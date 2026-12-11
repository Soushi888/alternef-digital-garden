---
title: "Scales by Harmonic Tension"
description: "A spectrum of scales and modes from the pentatonics to the chromatic scale, read along two separate axes: how dissonant a scale's intervals are, and whether it has a tonal center to resolve to."
aliases:
  - "Classement des gammes par tension"
  - "Scale Tension Spectrum"
tags: ["education", "music-theory", "music", "jazz"]
date: 2026-12-11
draft: false
---

Scales can be ordered by how much tension they carry, from the pentatonics, which barely contain a dissonance, to the chromatic scale, which contains every interval at once.
The ordering only makes sense once two kinds of tension are kept apart, the same two that [[harmonic-tension|Harmonic Tension]] separates for chords.

![A seascape from calm to crystal: a gold star over still water with a five-star constellation, seven ships circling one star, a ship pulled toward a lighthouse over a broken wave, then a six-pointed lattice, a four-fold knot and a twelve-fold rose with no central light](scales-tension-spectrum.webp)

*The spectrum as a seascape. Five stars for the pentatonics; one ship in seven rotations for the diatonic modes; a steeper sea, a missing step in the waves and a lighthouse for harmonic minor; then the gold center disappears into symmetric figures: six-fold for whole tone, four-fold for the diminished scale (it repeats every minor third), twelve-fold for chromatic.*

## Two Dimensions

- **Sonance (sensory dissonance)**: how many sharp intervals the scale contains, mainly semitones and tritones, plus the augmented second.
- **Function (tonal tension)**: how strongly the scale pulls toward a center.
  An asymmetric scale has one note that stands out as home; a symmetric scale repeats itself at a fixed interval, so no note can stand out.

Counting intervals gives the first axis exactly.
The second depends on structure: where the semitones sit relative to the tonic, and whether the scale has a center at all.

## The Spectrum

Counts below are interval classes in the pitch set: a "semitone" is any pair of notes a half step apart (including the wrap from 7 to 1), a "tritone" any pair six half steps apart.
Rows run from least to most tense; the order within each group is an interpretation of how the scales are heard and used, not a measurement.

| Scale or mode | Formula | Semitones | Tritones | Repeats at | Character |
|---|---|---|---|---|---|
| Major pentatonic | 1 2 3 5 6 | 0 | 0 | None | Almost no tension, pure consonance |
| Minor pentatonic | 1 b3 4 5 b7 | 0 | 0 | None | Almost no tension, darker color |
| Ionian (major) | 1 2 3 4 5 6 7 | 2 | 1 | None | Low; the reference functional tension (V to I) |
| Lydian | 1 2 3 #4 5 6 7 | 2 | 1 | None | Low to moderate; #4 floats upward and weakens the pull of the subdominant |
| Mixolydian | 1 2 3 4 5 6 b7 | 2 | 1 | None | Moderate; dominant color without a leading tone, so no strong resolution |
| Dorian | 1 2 b3 4 5 6 b7 | 2 | 1 | None | Moderate; open minor, little gravity |
| Aeolian (natural minor) | 1 2 b3 4 5 b6 b7 | 2 | 1 | None | Moderate; melancholic, no leading tone |
| Phrygian | 1 b2 b3 4 5 b6 b7 | 2 | 1 | None | High; b2 presses down onto the tonic |
| Locrian | 1 b2 b3 4 b5 b6 b7 | 2 | 1 | None | Very high; diminished fifth over the root, so no stable tonic triad |
| Melodic minor | 1 2 b3 4 5 6 7 | 2 | 2 | None | High; minor third against major sixth and seventh |
| Harmonic minor | 1 2 b3 4 5 b6 7 | 3 | 2 | None | Very high; adds the augmented second b6 to 7 |
| Whole tone | 1 2 3 #4 #5 b7 | 0 | 3 | Whole step | No center: tension of ambiguity |
| Diminished (octatonic) | 1 b2 #2 3 #4 5 6 b7 (half-whole) | 4 | 4 | Minor third | Very high: dense semitones and tritones, no center |
| Chromatic | all 12 notes | 12 | 6 | Half step | Maximal: every interval, no hierarchy |

The whole-half form of the diminished scale is 1 2 b3 4 b5 b6 6 7; it contains the same intervals.

## Reading the Spectrum

```mermaid
flowchart LR
    A["Pentatonics<br/>rest"] --> B["Diatonic modes<br/>functional tension"]
    B --> C["Melodic and harmonic minor<br/>sharpened function"]
    C --> D["Symmetric scales<br/>ambiguity, no center"]
    D --> E["Chromatic<br/>no hierarchy"]
```

From left to right, sonance rises overall, counting semitones and tritones together.
Function does not: it peaks in the middle, with the minor scales that have a leading tone, and then collapses once the scale becomes symmetric.

## Key Points

**The diatonic modes all have the same intervals.**
The seven modes are rotations of one collection, so each has exactly 2 semitones and 1 tritone.
What sets them apart is where those intervals fall relative to the tonic.
A semitone right above the tonic (Phrygian b2, Locrian b2) or a tritone against it (Locrian b5, Lydian #4) unsettles the center; a semitone right below it (Ionian and Lydian 7) strengthens it.

**Harmonic minor is the most tense asymmetric scale here.**
It keeps a clear center and a leading tone, but has 3 semitones, 2 tritones and the augmented second between b6 and 7, an interval no diatonic mode contains.

**Symmetric scales trade resolution for ambiguity.**
The whole tone and diminished scales repeat at a fixed interval, so every note has the same surroundings as several others and none can act as the tonic by itself.
Taken alone, they create structural instability rather than a need to resolve.

**In context they still resolve.**
Over a dominant chord, symmetric scales become functional: half-whole diminished over V7b9 and whole tone over V7#5 both lead to I.
The chord supplies the center the scale lacks.

**Chromatic is the limit case.**
All intervals coexist, sensory dissonance is at its maximum, and there is neither center nor hierarchy.

## Two Axes

|  | Asymmetric (has a center) | Symmetric (no center) |
|---|---|---|
| Few dissonant intervals | Pentatonics, Ionian | Whole tone (no semitones, but 3 tritones) |
| Many dissonant intervals | Locrian, harmonic minor | Diminished, chromatic |

Harmonic tension in the strict sense, a need to resolve, exists only in the left column.
On the right there is sonance (roughness) and ambiguity (no point of reference), until a chord underneath gives the scale somewhere to go.

## Related Topics

- [[harmonic-tension|Harmonic Tension]]: functions, degree stability, tendency tones and the physics of consonance
- [[knowledge/culture-and-education/music/theory/harmony/index|Harmony]]: parent topic
- [[knowledge/culture-and-education/music/theory/melody/index|Melody]]: scales as melodic material
- [[cymatics-and-sound-geometry|Cymatics and Sound Geometry]]: where the lattice imagery comes from, and its limits
- [[nuevo-tango|Nuevo Tango]]: jazz harmony and dissonance in tango

## References

- [Offtonic Theory, 6.5 Jazz Chords](https://offtonic.com/theory/book/6-5.html): modes of the major scale as chord-scales
- [Pitch class space, Wikipedia](https://en.wikipedia.org/wiki/Pitch_class_space): tonal hierarchy as nested levels, after Lerdahl
