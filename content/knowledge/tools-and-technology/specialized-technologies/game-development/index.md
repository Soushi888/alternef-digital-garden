---
title: Game Development
date: 2026-03-03
description: Tools, engines, and practices for creating interactive games and real-time 3D experiences
aliases:
  - Game Engines
  - Game Dev
tags: ["game-development", "game-engine", "real-time-3d"]
updated: 2026-12-03
---

## Overview

Game development encompasses the design, programming, art, and deployment of interactive software experiences. Modern game engines abstract much of the complexity of real-time rendering, physics simulation, audio, and input handling, allowing developers to focus on gameplay logic and content creation.

The tools in this section range from full-featured engines for professional studios to web-based frameworks for browser games.

## Topics in This Section

### [[unity|Unity]]
A cross-platform real-time engine used for 2D, 3D, VR, and AR applications. Unity uses C# for scripting and supports export to over 20 platforms including mobile, console, and WebGL. One of the most widely used engines in both indie and commercial game development.

### [[bevy|Bevy]]
A free and open-source, data-driven game engine written in Rust. Every part of Bevy, from the renderer to the UI, runs on its own [[entity-component-system|Entity Component System]], and the same code targets desktop, mobile and the web.

## Key Concepts

- **Scene Graph**: A hierarchical organization of game objects that compose a level or environment
- **Component System**: Behavior is added to objects by attaching components rather than deep class hierarchies; the [[entity-component-system|Entity Component System]] takes this furthest
- **Render Pipeline**: The sequence of steps that transforms 3D scene data into pixels on screen
- **Physics Engine**: Simulates collision detection, rigid body dynamics, and soft bodies
- **Asset Pipeline**: The process of importing, processing, and packaging art assets for runtime use

## Related Topics

- [[knowledge/tools-and-technology/programming-and-software-development/languages/c-sharp|C#]]
- [[webassembly|WebAssembly]]
- [[knowledge/tools-and-technology/specialized-technologies/index|Specialized Technologies]]
