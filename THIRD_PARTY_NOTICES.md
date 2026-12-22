# 第三方材料与许可

本文件由刘俊彦（字镇朴）整理，用于说明本插件中使用的第三方材料。

版权：本文件文字 © 2026 刘俊彦（字镇朴），采用 CC BY-SA 4.0。本文件引用的第三方材料，其版权归各自权利人所有，并按下列许可提供。

## 常用词表

`client.js` 中嵌入的 `COMMON_CJK_WORDS_RAW` 与 `COMMON_LATIN_WORDS_RAW` 是由 [wordfreq](https://github.com/rspeer/wordfreq) 3.1.1 的中文、英文数据生成的常用词表：

- 生成方式：调用 `wordfreq.top_n_list('zh', 30000)` 取中文前 30,000 个词，筛出含汉字的词；调用 `wordfreq.top_n_list('en', 30000)` 取英文前 30,000 个词。两份列表分别去掉含空白或 `|` 的词并去重，按词频顺序用 `|` 连接。
- 修改说明：只保留词形字符串，没有保留原始频率数值；生成的 Set 仅用于本插件的「匹配词过滤」。
- wordfreq 程序代码采用 Apache License 2.0；其数据文件按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。此处嵌入的常用词表是 wordfreq 数据的衍生作品，按 CC BY-SA 4.0 提供。
- 许可证全文见 `LICENSES/CC-BY-SA-4.0.txt`；本插件其余代码采用 AGPL-3.0-or-later，见 `LICENSE`。

### wordfreq 数据来源署名

wordfreq 的说明文件列出了以下数据来源；本常用词表承继这些署名要求：

- Google Books Ngrams（<https://books.google.com/ngrams>）和 Google Books Syntactic Ngrams。
- Leeds Internet Corpus（利兹大学翻译研究中心，<http://corpus.leeds.ac.uk/list.html>）。
- Wikipedia（<https://www.wikipedia.org>）。
- ParaCrawl（<https://paracrawl.eu>）。
- OPUS OpenSubtitles 2018（<http://opus.nlpl.eu/OpenSubtitles.php>），数据源自 OpenSubtitles 项目。
- SUBTLEX 词表系列（SUBTLEX-US、SUBTLEX-UK、SUBTLEX-CH、SUBTLEX-DE、SUBTLEX-NL），由 Marc Brysbaert 等人制作；wordfreq 说明要求再分发时注明 SUBTLEX 作者，并说明 SUBTLEX 是免费可用的数据。
- wordfreq 的说明还提到其自带由自定义应用统计的 Twitter 流式数据（仅词频统计，不重发 Twitter 内容）。
- wordfreq 的说明还提到其中文词频使用了 [Jieba](https://github.com/fxsjy/jieba) 分词器附带的词表；Jieba 版权归 Sun Junyi，采用 MIT 许可，许可证全文见 `LICENSES/MIT-jieba.txt`。

详细的数据来源与许可说明可参见 wordfreq 项目：<https://github.com/rspeer/wordfreq>。