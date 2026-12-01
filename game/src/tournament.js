
export function createSECTournament(standings) {
  const seeds = standings.map((team, index) => ({
    ...team,
    seed: index + 1
  }))

  const getSeed = number => seeds[number - 1]

  function createMatch(id, round, home = null, away = null) {
    return {
      id,
      round,
      home,
      away,
      homeScore: null,
      awayScore: null,
      played: false,
      winner: null,
      result: null
    }
  }

  const games = [
    // First Round
    createMatch(1, 1, getSeed(9), getSeed(16)),
    createMatch(2, 1, getSeed(12), getSeed(13)),
    createMatch(3, 1, getSeed(10), getSeed(15)),
    createMatch(4, 1, getSeed(11), getSeed(14)),

    // Second Round
    createMatch(5, 2, getSeed(8)),
    createMatch(6, 2, getSeed(5)),
    createMatch(7, 2, getSeed(7)),
    createMatch(8, 2, getSeed(6)),

    // Quarterfinals
    createMatch(9, 3, getSeed(1)),
    createMatch(10, 3, getSeed(4)),
    createMatch(11, 3, getSeed(2)),
    createMatch(12, 3, getSeed(3)),

    // Semifinals
    createMatch(13, 4),
    createMatch(14, 4),

    // Championship
    createMatch(15, 5)
  ]

  return {
    seeds,
    games,
    currentRound: 1,
    completed: false,
    champion: null
  }
}


export function getTournamentRoundName(round) {
  const names = {
    1: 'First Round',
    2: 'Second Round',
    3: 'Quarterfinals',
    4: 'Semifinals',
    5: 'Championship'
  }

  return names[round] || 'Unknown Round'
}


export function getTournamentRoundGames(tournament, round) {
  return tournament.games.filter(game => game.round === round)
}


export function getTournamentGame(tournament, id) {
  return tournament.games.find(game => game.id === id)
}


export function recordTournamentResult(tournament, gameId, result) {
  const game = getTournamentGame(tournament, gameId)

  if (!game || game.played || !game.home || !game.away) {
    return false
  }

  if (
    !Number.isFinite(result.home.score) ||
    !Number.isFinite(result.away.score) ||
    result.home.score === result.away.score
  ) {
    return false
  }

  game.homeScore = result.home.score
  game.awayScore = result.away.score
  game.result = result
  game.played = true

  game.winner = game.homeScore > game.awayScore
    ? game.home
    : game.away

  const advancement = {
    1: [5, 'away'],
    2: [6, 'away'],
    3: [7, 'away'],
    4: [8, 'away'],

    5: [9, 'away'],
    6: [10, 'away'],
    7: [11, 'away'],
    8: [12, 'away'],

    9: [13, 'home'],
    10: [13, 'away'],
    11: [14, 'home'],
    12: [14, 'away'],

    13: [15, 'home'],
    14: [15, 'away']
  }

  if (gameId === 15) {
    tournament.champion = game.winner
    tournament.completed = true
    return true
  }

  const [nextGameId, slot] = advancement[gameId]
  const nextGame = getTournamentGame(tournament, nextGameId)

  nextGame[slot] = game.winner

  const roundGames = getTournamentRoundGames(
    tournament,
    tournament.currentRound
  )

  if (roundGames.every(game => game.played)) {
    tournament.currentRound++
  }

  return true
}
