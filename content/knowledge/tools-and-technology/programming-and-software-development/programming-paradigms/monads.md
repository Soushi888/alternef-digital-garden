---
title: "Monads"
date: 2026-12-11
description: "A monad is a type constructor with two operations, return and bind, obeying three laws: a way to sequence computations that carry an effect, such as failure, state or I/O, as ordinary values."
aliases:
  - "Monad"
  - "Monade"
  - "Monadic Style"
tags: ["programming", "functional-programming", "programming-paradigms", "mathematics"]
draft: false
---

A monad is a way to sequence computations that carry something extra: the possibility of failing, a piece of state, a list of possible results, an interaction with the outside world.
It turns that extra into an ordinary data type, so a program can define its own control flow (exceptions, state, non-determinism, I/O) with types and functions instead of waiting for the language to provide it.
This is what [[algebraic-effects|Algebraic Effects in Direct Style]] calls "the real power of monads", and what effect handlers try to keep with less plumbing.

## Key Concepts

A monad is a type constructor `M` together with two operations:

- **`return`** (also called `pure`): wraps a plain value into a computation that does nothing else, `a -> M a`.
- **bind** (written `>>=` in Haskell, `flatMap` or `chain` elsewhere): runs a computation, hands its result to the next step, and lets that next step decide what to do, `M a -> (a -> M b) -> M b`.

Bind is where the extra lives.
For a computation that can fail, bind stops at the first failure.
For a list of possible results, bind tries the next step on every one of them.
For I/O, bind performs the first action before the second.
The code that chains the steps is the same in each case; only the monad changes.

## Origin

Eugenio Moggi introduced monads to computer science to give a semantics to programming languages with effects.
His insight was that a program is not just a function from values to values but a transformation that produces *computations* on those values, and that monads from category theory are the structure that represents those computations ("Notions of computation and monads", *Information and Computation* 93(1), 1991, after the 1989 conference paper "Computational lambda-calculus and monads").

Philip Wadler then turned Moggi's semantic tool into a programming technique.
His papers, "The essence of functional programming" (POPL 1992) and the lecture notes "Monads for functional programming", show monads simulating effects found in other languages, "such as global state, exception handling, output, or non-determinism", inside a pure language.
Haskell adopted the idea for its I/O, which is why the word is most often met there.

## The Three Laws

A type with `return` and bind is a monad only if they obey three laws, stated in the Haskell base library as:

| Law | Equation |
|---|---|
| Left identity | `return a >>= k = k a` |
| Right identity | `m >>= return = m` |
| Associativity | `m >>= (\x -> k x >>= h) = (m >>= k) >>= h` |

The first two say that `return` adds nothing.
The third says that how a chain of steps is grouped does not matter, which is what lets a long sequence be split into helper functions and recombined without changing its meaning.

## An Example: Computations That Can Fail

In Haskell, `Maybe` is the monad of computations that may produce nothing:

```haskell
safeDiv :: Int -> Int -> Maybe Int
safeDiv _ 0 = Nothing
safeDiv a b = Just (a `div` b)

calc :: Int -> Int -> Int -> Maybe Int
calc a b c = do
  x <- safeDiv a b
  y <- safeDiv x c
  return (x + y)
```

The `do` block is syntax for bind.
It desugars to `safeDiv a b >>= \x -> safeDiv x c >>= \y -> return (x + y)`.
If either division fails, the whole result is `Nothing`, and no line of `calc` checks for it.

The same structure written by hand in TypeScript, with no library:

```typescript
type Option<A> = { tag: "none" } | { tag: "some"; value: A }

const some = <A>(value: A): Option<A> => ({ tag: "some", value })
const none: Option<never> = { tag: "none" }

const flatMap = <A, B>(oa: Option<A>, f: (a: A) => Option<B>): Option<B> =>
  oa.tag === "none" ? oa : f(oa.value)

const safeDiv = (a: number, b: number): Option<number> =>
  b === 0 ? none : some(Math.floor(a / b))

const calc = (a: number, b: number, c: number) =>
  flatMap(safeDiv(a, b), (x) => flatMap(safeDiv(x, c), (y) => some(x + y)))
```

Without `do` notation the nesting shows what bind really does: each step is a function that receives the previous result.

## Monadic Style and Direct Style

**Direct style** is ordinary sequential code: `x = f(); y = g(x)`, where effects happen as a side effect of calling a function and nothing in the types says so.
**Monadic style** makes every effectful step explicit: each result is bound before the next step can use it, and the effect is visible in the type (`Maybe Int`, `IO ()`).

Monadic style buys typed, user-defined effects and keeps effectful computations as values that can be passed around, reused and run later.
It pays in plumbing: code is written on two levels (building a computation, then running it), combining several effects requires monad transformers, and adding an effect deep in a call chain changes the types all the way up.

Syntax can hide part of the plumbing without removing it.
Haskell's `do` notation and the generators of [[effect|Effect]] (`Effect.gen`, with `yield*`) make monadic code *look* direct while staying monadic underneath.
[[algebraic-effects|Algebraic effects]] take the other road: code really is in direct style, effects are declared in the type, and a handler in scope gives them their meaning.
That is the sense of "direct style" in that note's title.

## Monads Among Their Neighbours

Monads are not the only structure for computations with effects.
Applicative functors (which Conor McBride and Ross Paterson called idioms) and John Hughes's arrows are close relatives, and Sam Lindley, Philip Wadler and Jeremy Yallop summarised the difference as "idioms are oblivious, arrows are meticulous, monads are promiscuous".
A monad lets each step choose the next one from the result of the previous one, which is its power and also why its structure cannot be inspected before it runs.
An applicative fixes the shape of the computation in advance, so a parser or a build system can analyse it without executing it: the "static control flow" that, as the [[algebraic-effects|algebraic effects]] note explains, effect handlers give up.

## Related Topics

- [[algebraic-effects|Algebraic Effects in Direct Style]]
- [[functional-programming|Functional Programming]]
- [[effect|Effect]]
- [[haskell|Haskell]]
- [[unison|Unison]]
- [[algebraic-data-types|Algebraic Data Types]]
- [[orthogonality-and-functional-programming|Orthogonality and Functional Programming]]
- [[knowledge/tools-and-technology/programming-and-software-development/programming-paradigms/index|Programming Paradigms]]

## References

- Eugenio Moggi, ["Notions of computation and monads"](https://doi.org/10.1016/0890-5401(91)90052-4), *Information and Computation* 93(1): 55-92, 1991
- Eugenio Moggi, "Computational lambda-calculus and monads", *Proceedings of the Fourth Annual Symposium on Logic in Computer Science*, 1989
- Philip Wadler, [Monads, Arrows, and Idioms](https://homepages.inf.ed.ac.uk/wadler/topics/monads.html) (his page collecting "Monads for functional programming", "The essence of functional programming" and related papers)
- [Control.Monad, Haskell base library documentation](https://hackage.haskell.org/package/base/docs/Control-Monad.html) (the monad laws)
- [Monad (functional programming), Wikipedia](https://en.wikipedia.org/wiki/Monad_(functional_programming))
