"""Parse article metadata and inspect visible Markdown without executing MDX."""

from dataclasses import dataclass, field
import re
from textwrap import shorten

import yaml
from markdown_it import MarkdownIt


class FrontmatterLoader(yaml.SafeLoader):
    def construct_mapping(self, node, deep=False):
        mapping = super().construct_mapping(node, deep)
        if len(mapping) != len(node.value):
            raise ValueError("Duplicate YAML key")
        if not all(isinstance(key, str) for key in mapping):
            raise ValueError("Expected string keys in frontmatter")
        return mapping


# Astro permits unquoted ISO dates. Preserve their spelling for the JSON Schema.
FrontmatterLoader.add_constructor(
    "tag:yaml.org,2002:timestamp", FrontmatterLoader.construct_yaml_str
)
FRONTMATTER = re.compile(r"\A---[ \t]*\n(.*?)^---[ \t]*(?:\n|\Z)", re.M | re.S)


def split_article(text):
    match = FRONTMATTER.match(text)
    if not match:
        raise ValueError("Expected YAML frontmatter between --- lines")
    metadata = yaml.load(match[1], Loader=FrontmatterLoader)
    return metadata, text[match.end():], match[0].count("\n") + 1


MARKDOWN = MarkdownIt("commonmark", {"html": False}).enable("table")
COMMENTS = re.compile(r"<!--.*?-->|\{/\*.*?\*/\}", re.S)
TAG = re.compile(r"</?[A-Za-z][\w.-]*(?:\s[^<>]*)?/?>")
CITATION = re.compile(r"\[(S[0-9]+)\]")
CLAIM = re.compile(
    r"\d|\b(?:should|must|need(?:s)? to|avoid|take|wait|do not|never|"
    r"recommend\w*|contraindicated|safe|unsafe|risk|dose|dosage|"
    r"vaccinat\w*|seek care|call your|can cause|can prevent)\b", re.I
)
SPANISH_CLAIM = re.compile(
    r"\b(?:debe[ns]?|evit[ae]r?|nunca|recomienda[n]?|riesgos?|dosis|"
    r"contraindicad[oa]s?|puede causar|busque atención|llame al)\b", re.I
)
SECTIONS = {
    "At a Glance": r"\b(?:at a glance|en resumen|resumen rápido|de un vistazo)\b",
    "When to Talk to a Doctor / Red Flags": (
        r"\b(?:señales de alerta|signos de alarma|cuándo (?:hablar con|consultar a|llamar a) (?:un |su |tu )?médico)\b|"
        r"\bred flags\b|\bwhen to (?:talk to|call|contact|see) (?:a |your )?"
        r"(?:doctor|provider)\b|\bwhen to seek (?:urgent |medical )?care\b"
    ),
    "Official Sources": r"\b(?:official sources|fuentes oficiales)\b",
}
COMPONENT_HEADINGS = {
    "AtAGlance": "At a Glance",
    "RedFlags": "Red Flags",
    "SourcesLog": "Official Sources",
}


def layout_has_sources(root):
    """The Astro article layout can render the log from the article's sources."""
    web = root / "web/src"
    layout = web / "layouts/ArticleLayout.astro"
    log = web / "components/SourcesLog.astro"
    if not layout.is_file() or not log.is_file():
        return False
    template = COMMENTS.sub("", layout.read_text(encoding="utf-8"))
    component = COMMENTS.sub("", log.read_text(encoding="utf-8"))
    i18n = web / "lib/i18n.ts"
    i18n_text = i18n.read_text(encoding="utf-8") if i18n.is_file() else ""
    has_heading = bool(
        re.search(r"<h[1-6]\b[^>]*>\s*Official Sources\b", component, re.I)
        or (
            re.search(r"<h[1-6]\b[^>]*>[^<]*(?:sources\.heading|article\.sourcesLog)[^<]*</h[1-6]>", component)
            and re.search(r"Official Sources", i18n_text, re.I)
        )
    )
    return bool(
        re.search(r"<SourcesLog\b[^>]*\bsources=\{fm\.sources\}", template)
        and has_heading
    )


def syllables(word):
    """Approximate English syllables using vowel groups and common silent endings."""
    word = word.lower().replace("'", "")
    if word.endswith("e") and not re.search(r"[^aeiouy]le$", word):
        word = word[:-1]
    return max(1, len(re.findall(r"[aeiouy]+", word)))


def grade_level(paragraphs):
    words = sentences = total_syllables = 0
    for paragraph in paragraphs:
        for sentence in re.split(r"[.!?]+(?:\s+|$)", paragraph):
            tokens = re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|\d+(?:[.,]\d+)*", sentence)
            if tokens:
                sentences += 1
                words += len(tokens)
                total_syllables += sum(map(syllables, tokens))
    if not words:
        return None
    return round(0.39 * words / sentences + 11.8 * total_syllables / words - 15.59, 2)


def words_per_sentence(paragraphs):
    counts = [len(re.findall(r"[^\W_]+(?:[.,]\d+)*", sentence))
              for paragraph in paragraphs
              for sentence in re.split(r"[.!?]+(?:\s+|$)", paragraph)]
    counts = [n for n in counts if n]
    return round(sum(counts) / len(counts), 2) if counts else None


@dataclass
class ArticleBody:
    headings: list = field(default_factory=list)
    citations: dict = field(default_factory=dict)
    uncited: list = field(default_factory=list)
    prose: list = field(default_factory=list)
    links: list = field(default_factory=list)
    spanish: bool = False

    def inspect_block(self, text, line, *, table=False, heading=False, references=False):
        for source_id in CITATION.findall(text):
            self.citations.setdefault(source_id, line)
        if heading:
            self.headings.append(text)
        if heading or references:
            return
        text = re.sub(r"https?://\S+", "", text)
        # Keep the end of "EE. UU." as a possible sentence boundary, but
        # never split a claim from its source at an internal abbreviation.
        if self.spanish:
            text = re.sub(r"\bEE\.(?=\s+UU\.)", "EE", text)
        text = re.sub(r"\bE\.(?=\s+coli\b)", "E", text)
        # Attach citations just after a full stop to the preceding claim.
        text = re.sub(r"([.!?])\s*((?:\[S\d+\]\s*)+)", r" \2\1 ", text)
        for sentence in re.split(r"(?<=[.!?])\s+", text):
            sentence = sentence.strip()
            if sentence.endswith(("?", ":")):
                continue
            claim = CLAIM.search(sentence) or (self.spanish and SPANISH_CLAIM.search(sentence))
            if claim and not CITATION.search(sentence):
                self.uncited.append((line, shorten(sentence, width=160)))
        if not table:
            self.prose.append(CITATION.sub("", text))


def inspect_body(body, first_line, *, spanish=False):
    body = COMMENTS.sub(lambda m: "\n" * m[0].count("\n"), body)
    body = re.sub(r"(?im)^[ \t]*(?:import|export)\s+.*$", "", body)
    body = re.sub(r"(?i)<h([1-6])\b[^>]*>(.*?)</h\1>", r"## \2", body)
    body = re.sub(
        r"(?m)^[ \t]*<(AtAGlance|RedFlags|SourcesLog)\b[^>]*>",
        lambda m: "## " + COMPONENT_HEADINGS[m[1]] + "\n" * m[0].count("\n"),
        body,
    )
    body = TAG.sub(lambda m: "\n" * m[0].count("\n"), body)
    result = ArticleBody(spanish=spanish)
    references = False
    row = None
    tokens = MARKDOWN.parse(body)
    for index, token in enumerate(tokens):
        if token.type == "tr_open":
            row = []
            row_line = first_line + token.map[0]
            header_row = tokens[index + 1].type == "th_open"
        elif token.type == "tr_close":
            result.inspect_block(" ".join(row), row_line, table=True,
                                 references=references or header_row)
            row = None
        elif token.type == "inline":
            parts = []
            for pos, child in enumerate(token.children):
                if child.type in ("link_open", "image"):
                    url = child.attrGet("href") or child.attrGet("src")
                    if url:
                        result.links.append(url)
                elif child.type in ("softbreak", "hardbreak"):
                    parts.append(" ")
                elif child.type == "text":
                    # Markdown links such as [S1](url) lose their brackets in the AST.
                    linked_id = (pos > 0 and token.children[pos - 1].type == "link_open"
                                 and re.fullmatch(r"S[0-9]+", child.content))
                    parts.append(f"[{child.content}]" if linked_id else child.content)
            text = "".join(parts)
            if row is not None:
                row.append(text)
                continue
            heading = tokens[index - 1].type == "heading_open"
            if heading:
                references = bool(re.search(SECTIONS["Official Sources"], text, re.I))
            result.inspect_block(text, first_line + token.map[0],
                                 heading=heading, references=references)
    return result
