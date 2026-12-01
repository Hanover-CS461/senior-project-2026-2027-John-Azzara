
export function getSeasonStats(schedule) {
  const players = new Map()

  const statKeys = [
    'minutes',
    'points',
    'rebounds',
    'assists',
    'steals',
    'turnovers',
    'fouls',
    'fgm',
    'fga',
    'threePM',
    'threePA',
    'ftm',
    'fta'
  ]

  for (const game of schedule) {
    if (!game.played || !game.result) continue

    for (const team of [game.result.home, game.result.away]) {
      for (const player of team.players) {

        const key = `${team.name}-${player.number}-${player.name}`

        if (!players.has(key)) {
          const seasonPlayer = {
            name: player.name,
            team: team.name,
            number: player.number,
            position: player.position,
            gamesPlayed: 0
          }

          for (const stat of statKeys) {
            seasonPlayer[stat] = 0
          }

          players.set(key, seasonPlayer)
        }

        const seasonPlayer = players.get(key)

        // Do not count players who did not enter the game
        const appeared = player.minutes > 0 ||
          statKeys.some(stat => Number(player[stat]) > 0)

        if (!appeared) continue

        seasonPlayer.gamesPlayed++

        for (const stat of statKeys) {
          seasonPlayer[stat] += Number(player[stat]) || 0
        }
      }
    }
  }

  return [...players.values()].map(player => {
    const games = player.gamesPlayed || 1

    return {
      ...player,

      mpg: player.minutes / games,
      ppg: player.points / games,
      rpg: player.rebounds / games,
      apg: player.assists / games,
      spg: player.steals / games,
      topg: player.turnovers / games,
      pfpg: player.fouls / games,

      fgPct: player.fga > 0
        ? (player.fgm / player.fga) * 100
        : 0,

      threePct: player.threePA > 0
        ? (player.threePM / player.threePA) * 100
        : 0,

      ftPct: player.fta > 0
        ? (player.ftm / player.fta) * 100
        : 0
    }
  })
}
