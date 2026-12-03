
import assert from 'node:assert/strict'

import {
  generateSECSchedule,
  getTeamSchedule
} from '../src/schedule.js'

import {
  createGame,
  simulateGame
} from '../src/simulation.js'

import { getSeasonStats } from '../src/seasonStats.js'

import {
  createSECTournament,
  getTournamentRoundGames,
  recordTournamentResult
} from '../src/tournament.js'


// ==========================
// SCHEDULE TESTS
// ==========================

console.log('\nSCHEDULE TESTS')

const schedule = generateSECSchedule(2026)

const teams = [...new Set(
  schedule.flatMap(g => [g.home, g.away])
)]

// Test 1: Total number of games
assert.equal(schedule.length, 144)
console.log('Test 1 passed: Total games')

// Test 2: Number of SEC teams
assert.equal(teams.length, 16)
console.log('Test 2 passed: Conference size')

// Test 3: Every team plays 18 games
for (const team of teams) {
  assert.equal(getTeamSchedule(schedule, team).length, 18)
}
console.log('Test 3 passed: Team schedules')

// Test 4: Every team plays 9 home games
for (const team of teams) {
  assert.equal(schedule.filter(g => g.home === team).length, 9)
}
console.log('Test 4 passed: Home games')

// Test 5: Every team plays 9 away games
for (const team of teams) {
  assert.equal(schedule.filter(g => g.away === team).length, 9)
}
console.log('Test 5 passed: Away games')

// Test 6: Teams cannot play themselves
assert.ok(schedule.every(g => g.home !== g.away))
console.log('Test 6 passed: Valid matchups')

// Test 7: Games start unplayed
assert.ok(schedule.every(g => g.played === false))
console.log('Test 7 passed: Initial game status')

// Test 8: Each round contains 8 games
for (let round = 1; round <= 18; round++) {
  assert.equal(
    schedule.filter(g => g.round === round).length, 8
  )
}
console.log('Test 8 passed: Round size')

// Test 9: Teams cannot play twice in one round
for (let round = 1; round <= 18; round++) {
  const games = schedule.filter(g => g.round === round)
  const roundTeams = games.flatMap(g => [g.home, g.away])

  assert.equal(new Set(roundTeams).size, 16)
}
console.log('Test 9 passed: No scheduling conflicts')


// ==========================
// SIMULATION TESTS
// ==========================

console.log('\nSIMULATION TESTS')

// Create two simple teams for testing
function makeTestTeam(team) {
  return {
    team,

    players: ['PG', 'SG', 'SF', 'PF', 'C'].map(
      (position, index) => ({
        name: `${team} Player ${index + 1}`,
        number: index + 1,
        position
      })
    ),

    lineup: {
      PG: 0,
      SG: 1,
      SF: 2,
      PF: 3,
      C: 4
    },

    rotation: [40, 40, 40, 40, 40],

    tactics: {}
  }
}

const game = createGame(
  makeTestTeam('Kentucky'),
  makeTestTeam('Florida')
)

// Test 10: Games start with zero points
assert.equal(game.home.score, 0)
assert.equal(game.away.score, 0)
console.log('Test 10 passed: Starting score')

// Test 11: Games start unfinished
assert.equal(game.finished, false)
console.log('Test 11 passed: Initial game state')

// Simulate the entire game
const result = simulateGame(game)

// Test 12: Simulation finishes
assert.equal(game.finished, true)
console.log('Test 12 passed: Game completion')

// Test 13: Final scores are valid
assert.ok(Number.isFinite(result.home.score))
assert.ok(Number.isFinite(result.away.score))
assert.ok(result.home.score >= 0)
assert.ok(result.away.score >= 0)
console.log('Test 13 passed: Valid scores')

// Test 14: Games cannot end in a tie
assert.notEqual(result.home.score, result.away.score)
console.log('Test 14 passed: No tied games')

// Test 15: Player points match team scores
for (const team of [result.home, result.away]) {
  const totalPoints = team.players.reduce(
    (sum, player) => sum + player.points, 0
  )

  assert.equal(totalPoints, team.score)
}
console.log('Test 15 passed: Player scoring totals')


// ==========================
// SEASON STATISTICS TESTS
// ==========================

console.log('\nSEASON STATISTICS TESTS')

// Test 16: No statistics before games are played
assert.equal(getSeasonStats(schedule).length, 0)
console.log('Test 16 passed: Empty season statistics')

// Create sample player statistics
const samplePlayer = {
  name: 'Test Player',
  number: 1,
  position: 'PG',
  minutes: 30,
  points: 20,
  rebounds: 6,
  assists: 4,
  steals: 2,
  turnovers: 1,
  fouls: 2,
  fgm: 8,
  fga: 16,
  threePM: 2,
  threePA: 5,
  ftm: 2,
  fta: 2
}

const sampleGame = {
  played: true,

  result: {
    home: {
      name: 'Kentucky',
      players: [samplePlayer]
    },

    away: {
      name: 'Florida',
      players: []
    }
  }
}

const stats = getSeasonStats([
  sampleGame,
  sampleGame
])

const player = stats[0]

// Test 17: Games played are counted correctly
assert.equal(player.gamesPlayed, 2)
console.log('Test 17 passed: Games played')

// Test 18: Total points are calculated correctly
assert.equal(player.points, 40)
console.log('Test 18 passed: Season point totals')

// Test 19: Per-game averages are correct
assert.equal(player.ppg, 20)
assert.equal(player.rpg, 6)
assert.equal(player.apg, 4)
assert.equal(player.mpg, 30)
console.log('Test 19 passed: Player averages')

// Test 20: Shooting percentages are correct
assert.equal(player.fgPct, 50)
assert.equal(player.threePct, 40)
assert.equal(player.ftPct, 100)
console.log('Test 20 passed: Shooting percentages')


// ==========================
// SEC TOURNAMENT TESTS
// ==========================

console.log('\nTOURNAMENT TESTS')

// Create sample standings
const standings = teams.map((team, index) => ({
  team,
  wins: 16 - index,
  losses: 2 + index
}))

const tournament = createSECTournament(standings)

// Test 21: Tournament contains 16 teams
assert.equal(tournament.seeds.length, 16)
console.log('Test 21 passed: Tournament size')

// Test 22: Tournament contains 15 games
assert.equal(tournament.games.length, 15)
console.log('Test 22 passed: Bracket size')

// Test 23: First round contains the correct seeds
const firstRound = getTournamentRoundGames(tournament, 1)

assert.equal(firstRound.length, 4)
assert.equal(firstRound[0].home.seed, 9)
assert.equal(firstRound[0].away.seed, 16)
console.log('Test 23 passed: Tournament seeding')

// Test 24: Winners advance to the next round
recordTournamentResult(tournament, 1, {
  home: { score: 80 },
  away: { score: 70 }
})

assert.equal(tournament.games[0].played, true)
assert.equal(tournament.games[4].away.seed, 9)
console.log('Test 24 passed: Winner advancement')

// Test 25: Tournament finishes with a champion
for (const match of tournament.games) {
  if (!match.played) {
    recordTournamentResult(tournament, match.id, {
      home: { score: 80 },
      away: { score: 70 }
    })
  }
}

assert.equal(tournament.completed, true)
assert.equal(tournament.champion.seed, 1)
console.log('Test 25 passed: Tournament champion')


// ==========================
// FINAL RESULT
// ==========================

console.log('\nAll 25 tests passed!')


// run these with 
// node tests/tests.js