import htmlPlugin from "prettier/plugins/html";

const TARGET_TYPE = "text/x-template";
const AST_FORMAT = "x-template-html-ast";

const baseParser = htmlPlugin.parsers.html;
const basePrinter = htmlPlugin.printers.html;

function normalize(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

function getAttrValue(node, attrName) {
  const attrs = Array.isArray(node?.attrs) ? node.attrs : [];

  for (const attr of attrs) {
    if (normalize(attr?.name || attr?.fullName) !== normalize(attrName)) {
      continue;
    }

    if (typeof attr?.value === "string") {
      return attr.value;
    }

    if (Array.isArray(attr?.value) && attr.value.length > 0) {
      return String(attr.value[0]);
    }

    return "";
  }

  return null;
}

function isTargetScript(node) {
  const tagName = normalize(node?.name || node?.fullName || node?.tagName);
  if (tagName !== "script") {
    return false;
  }

  return normalize(getAttrValue(node, "type")) === TARGET_TYPE;
}

function getTextValue(node) {
  if (typeof node?.value === "string") {
    return node.value;
  }

  if (typeof node?.data === "string") {
    return node.data;
  }

  return "";
}

function isScriptContentNode(node) {
  if (!node || typeof node !== "object") {
    return false;
  }

  return (
    typeof node.value === "string" &&
    !node.name &&
    !node.fullName &&
    !node.tagName &&
    !Array.isArray(node.attrs)
  );
}

const plugin = {
  languages: [
    {
      name: "HTML (x-template script)",
      parsers: ["x-template-html"],
      extensions: [".html", ".htm"],
      vscodeLanguageIds: ["html"],
    },
  ],
  parsers: {
    "x-template-html": {
      ...baseParser,
      astFormat: AST_FORMAT,
    },
  },
  printers: {
    [AST_FORMAT]: {
      ...basePrinter,
      embed(path, options) {
        const node = path.getValue();
        const parent =
          typeof path.getParentNode === "function"
            ? path.getParentNode()
            : null;

        if (isTargetScript(parent) && isScriptContentNode(node)) {
          return async (textToDoc) => {
            const source = getTextValue(node);

            if (!source.trim()) {
              return "";
            }

            return textToDoc(source, {
              ...options,
              parser: "html",
            });
          };
        }

        if (typeof basePrinter.embed === "function") {
          return basePrinter.embed(path, options);
        }

        return null;
      },
    },
  },
};

export default plugin;
