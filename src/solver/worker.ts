import type { Project } from '../domain/project.ts';
import { solve } from './solve.ts';

self.onmessage = ({ data }: MessageEvent<Project>) => self.postMessage(solve(data));
