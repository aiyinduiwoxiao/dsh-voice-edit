/*
 * DSH Voice Edit · 语音输入速纠
 * Copyright (C) 2026 刘俊彦（字镇朴）
 *
 * 本文件是「DSH Voice Edit · 语音输入速纠」的一部分。
 *
 * 本程序是自由软件：你可以按照自由软件基金会发布的 GNU Affero 通用公共许可证
 * （第 3 版或你选择的任何更高版本）的条款重新分发和/或修改它。
 *
 * 本程序的分发是希望它有用，但不提供任何担保；甚至不包括对适销性或特定用途
 * 适用性的默示担保。详情请参阅 GNU Affero 通用公共许可证。
 *
 * 你应该已经随本程序收到一份 GNU Affero 通用公共许可证的副本。如果没有，
 * 请参阅 <https://www.gnu.org/licenses/>。
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');

function loadPlugin(settings, dictionary) {
  const storage = new Map();
  const localStorage = {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, String(value)); },
    removeItem(key) { storage.delete(key); },
  };
  localStorage.setItem('dsh.voice-edit.settings.v1', JSON.stringify(settings || {}));
  localStorage.setItem('dsh.voice-edit.dictionary.v1', JSON.stringify(dictionary || { entries: [], pending: {} }));
  let definition = null;
  const windowStub = {
    localStorage,
    __ModuleLoader__: { load(value) { definition = value; } },
  };
  new Function('window', source)(windowStub);
  if (definition === null) throw new Error('client module did not register');
  const react = {
    createElement() { return null; },
    Fragment: 'Fragment',
    useState(value) { return [value, () => {}]; },
    useEffect() {},
    useRef(value) { return { current: value }; },
    useLayoutEffect() {},
    useMemo(fn) { return fn(); },
    useCallback(fn) { return fn; },
  };
  const reactDom = { createPortal() { return null; } };
  const plugin = definition.factory(function require(name) {
    if (name === 'react') return react;
    if (name === 'react-dom') return reactDom;
    throw new Error('unexpected module: ' + name);
  });
  const cleanups = [];
  const ctx = {
    effect(fn) {
      const cleanup = fn();
      if (typeof cleanup === 'function') cleanups.push(cleanup);
      return cleanup;
    },
    locale: { register() { return () => {}; } },
    slots: { inject() {}, register() {} },
  };
  plugin.apply(ctx);
  return {
    api: windowStub.__dshVoiceEdit,
    getApi() { return windowStub.__dshVoiceEdit; },
    cleanup() { for (const fn of cleanups) fn(); },
  };
}

test('跨插件接口在 apply 时注册，清理时移除', () => {
  const fixture = loadPlugin({}, { entries: [], pending: {} });
  try {
    assert.equal(fixture.api.version, 1);
    assert.equal(typeof fixture.api.processInsertion, 'function');
  } finally {
    fixture.cleanup();
  }
  assert.equal(fixture.getApi(), undefined);
});

test('批注接口按当前词库与清理设置处理语音插入，并回扫同一行前缀', () => {
  const entries = [{ id: '1', from: '子明', to: '子民', mode: 'auto', count: 0 }];
  const fixture = loadPlugin({ removePunctuation: true, removeSpaces: false, processPaste: false }, { entries, pending: {} });
  try {
    assert.deepEqual(fixture.api.processInsertion('ab', 1, 1, '子明。', 'voice'), { draft: 'a子民b', caret: 3 });
    assert.deepEqual(fixture.api.processInsertion('子明x', 3, 3, 'y', 'voice'), { draft: '子民xy', caret: 4 });
    assert.deepEqual(fixture.api.processInsertion('子明', 2, 2, '\nfoo', 'voice'), { draft: '子明\nfoo', caret: 6 });
    assert.deepEqual(fixture.api.processInsertion('', 0, 0, '\nfoo', 'voice'), { draft: '\nfoo', caret: 4 });
  } finally {
    fixture.cleanup();
  }
});

test('批注接口的粘贴通道受处理粘贴开关控制，并按设置去空格', () => {
  const entries = [{ id: '1', from: '子明', to: '子民', mode: 'auto', count: 0 }];
  const disabled = loadPlugin({ processPaste: false }, { entries, pending: {} });
  try {
    assert.equal(disabled.api.processInsertion('ab', 1, 1, '子明。', 'paste'), null);
  } finally {
    disabled.cleanup();
  }
  const enabled = loadPlugin({ removePunctuation: false, removeSpaces: true, processPaste: true }, { entries, pending: {} });
  try {
    assert.deepEqual(enabled.api.processInsertion('ab', 1, 1, '子明 。', 'paste'), { draft: 'a子民。b', caret: 4 });
  } finally {
    enabled.cleanup();
  }
});
