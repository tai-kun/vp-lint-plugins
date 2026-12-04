import { definePlugin } from "vite-plus/lint/plugins";
import type { Plugin } from "vite-plus/lint/plugins";

import blankLine from "./rules/blank-line.js";
import catchParamName from "./rules/catch-param-name.js";
import commentJapaneseSpacing from "./rules/comment-japanese-spacing.js";
import commentOneSentencePerLine from "./rules/comment-one-sentence-per-line.js";
import explicitMemberAccessibility from "./rules/explicit-member-accessibility.js";
import jsdocParamOrder from "./rules/jsdoc-param-order.js";
import jsdocTagLines from "./rules/jsdoc-tag-lines.js";
import jsdocTagOrder from "./rules/jsdoc-tag-order.js";
import memberOrdering from "./rules/member-ordering.js";
import mergeImports from "./rules/merge-imports.js";
import noAwaitInExpect from "./rules/no-await-in-expect.js";
import noUseEffect from "./rules/no-use-effect.js";
import objectPropertiesNewline from "./rules/object-properties-newline.js";
import overloadSignaturesAdjacent from "./rules/overload-signatures-adjacent.js";
import sortImportExportSpecifiers from "./rules/sort-import-export-specifiers.js";
import sortJsxProps from "./rules/sort-jsx-props.js";
import sortObjectProperties from "./rules/sort-object-properties.js";
import sortTypeMembers from "./rules/sort-type-members.js";
import spacedComment from "./rules/spaced-comment.js";
import typeLiteralPropertiesNewline from "./rules/type-literal-properties-newline.js";

const plugin: Plugin = definePlugin({
  meta: { name: "tai-kun" },
  rules: {
    "blank-line": blankLine,
    "merge-imports": mergeImports,
    "no-use-effect": noUseEffect,
    "sort-jsx-props": sortJsxProps,
    "spaced-comment": spacedComment,
    "jsdoc-tag-lines": jsdocTagLines,
    "jsdoc-tag-order": jsdocTagOrder,
    "member-ordering": memberOrdering,
    "catch-param-name": catchParamName,
    "jsdoc-param-order": jsdocParamOrder,
    "sort-type-members": sortTypeMembers,
    "no-await-in-expect": noAwaitInExpect,
    "sort-object-properties": sortObjectProperties,
    "comment-japanese-spacing": commentJapaneseSpacing,
    "object-properties-newline": objectPropertiesNewline,
    "overload-signatures-adjacent": overloadSignaturesAdjacent,
    "comment-one-sentence-per-line": commentOneSentencePerLine,
    "explicit-member-accessibility": explicitMemberAccessibility,
    "sort-import-export-specifiers": sortImportExportSpecifiers,
    "type-literal-properties-newline": typeLiteralPropertiesNewline,
  },
});

export default plugin;
