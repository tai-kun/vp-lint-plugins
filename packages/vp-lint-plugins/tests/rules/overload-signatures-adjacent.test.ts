import overloadSignaturesAdjacent from "../../src/rules/overload-signatures-adjacent.js";
import { createRuleTester } from "../support/rule-tester.js";

const ruleTester = createRuleTester();
ruleTester.run("overload-signatures-adjacent", overloadSignaturesAdjacent, {
  valid: [
    `
function f(a: string): void;
function f(a: number): void;
function f(a: string | number): void {}
    `,
    `
function f(a: string): void;
function f(a: string): void {}

function g() {}
    `,
    `
function f(a: string): void;
function f(a: string): void {}
    `,
    `
function f(a: string): void;
// comment
function f(a: string): void {}
    `,
    `
class A {
  f(a: string): void;
  f(a: number): void;
  f(a: string | number): void {}
}
    `,
    `
class A {
  a = 1;

  f(): void {}
}
    `,
    `
class A {
  [sym](a: string): void;

  [sym](a: string): void {}
}
    `,
    `
declare class A {
  f(a: string): void;

  g(a: string): void;
}
    `,
    `
declare function f(a: string): void;
    `,
    `
declare function f(a: string): void;

const x = 1;
    `,
    `
declare function f(a: string): void;

declare function g(a: string): void;
    `,
    `
export const x = 1;
    `,
    `
export declare function f(a: string): void;
    `,
    `
export declare function f(a: string): void;

export const x = 1;
    `,
    `
export declare function f(a: string): void;

export declare function g(a: string): void;
    `,
  ],
  invalid: [
    {
      code: `
function f(a: string): void;

function f(a: number): void;
function f(a: string | number): void {}
      `,
      errors: [{ messageId: "adjacent" }],
      output: `
function f(a: string): void;
function f(a: number): void;
function f(a: string | number): void {}
      `,
    },
    {
      code: `
function f(a: string): void;

function f(a: string): void {}
      `,
      errors: [{ messageId: "adjacent" }],
      output: `
function f(a: string): void;
function f(a: string): void {}
      `,
    },
    {
      code: `
class A {
  f(a: string): void;

  f(a: number): void;
  f(a: string | number): void {}
}
      `,
      errors: [{ messageId: "adjacent" }],
      output: `
class A {
  f(a: string): void;
  f(a: number): void;
  f(a: string | number): void {}
}
      `,
    },
    {
      code: `
class A {
  "foo"(a: string): void;

  "foo"(a: string): void {}
}
      `,
      errors: [{ messageId: "adjacent" }],
      output: `
class A {
  "foo"(a: string): void;
  "foo"(a: string): void {}
}
      `,
    },
    {
      code: `
export function f(a: string): void;

export function f(a: string): void {}
      `,
      errors: [{ messageId: "adjacent" }],
      output: `
export function f(a: string): void;
export function f(a: string): void {}
      `,
    },
  ],
});
