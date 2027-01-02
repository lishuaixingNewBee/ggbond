// The built-in courses used to validate anonymous race-attempt telemetry.
import * as loop from '../src/game/routes/course.js'
import * as island from '../src/game/routes/manhattan.js'

export const courses=new Map([[loop.version,loop],[island.version,island]])
