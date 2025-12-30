<template>
  <div class="player-list">
    <div class="player-list__header">
      <h1 class="player-list__header-title">Bannerse Events</h1>
      <!-- <p class="player-list__header-description">Select an event to view live streams and fan engagement</p> -->
    </div>

    <div class="player-list__grid">
      <div
        v-for="player in players"
        :key="player.id"
        class="player-card"
        @click="navigateToPlayer(player.id)"
      >
        <div class="player-card__content">
          <div class="player-card__icon">
            <div class="player-icon">{{ player.icon }}</div>
          </div>
          <div class="player-card__info">
            <h3 class="player-card__title">{{ player.name }}</h3>
            <p class="player-card__description">{{ player.description }}</p>
          </div>
          <div class="player-card__arrow">
            <div class="next-icon">→</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PlayerList',
  data() {
    return {
      players: [
        {
          id: 'Bowhunters-Brawl-FanZone',
          name: 'Bowhunters Brawl FanZone',
          description: 'Live bowhunting competition and fan engagement',
          icon: '🏹'
        },
        {
          id: 'arena4_motogp_Hungary_2025',
          name: 'MotoGP Hungary 2025',
          description: 'MotoGP racing action from Hungary',
          icon: '🏍️'
        },
        {
          id: 'worldrx_Kymiring_2025_Fanzone',
          name: 'World RX Kymiring 2025',
          description: 'World Rallycross Championship at Kymiring',
          icon: '🏎️'
        },
        {
          id: 'summer_nationals_fanzone',
          name: 'Summer Nationals FanZone',
          description: 'Summer racing championships and fan activities',
          icon: '🏁'
        },
        {
          id: 'worldsbk_2025',
          name: 'WorldSBK 2025',
          description: 'World Superbike Championship racing',
          icon: '🏍️'
        },
        {
          id: 'mxgp_kymiring',
          name: 'MXGP Kymiring',
          description: 'Motocross World Championship at Kymiring',
          icon: '🏍️'
        },
        {
          id: 'rallyhungary',
          name: 'Rally Hungary',
          description: 'Hungarian rally racing championship',
          icon: '🚗'
        },
        {
          id: 'rallyxeuroleague',
          name: 'RallyX Euroleague',
          description: 'European rallycross league competition',
          icon: '🏎️'
        },
        {
          id: 'ferfi_MK_negyesdonto',
          name: 'Férfi MK Negyeddöntő',
          description: 'Men\'s Hungarian Cup Quarter Finals',
          icon: '⚽'
        },
        {
          id: 'noi_MK_negyesdonto',
          name: 'Női MK Negyeddöntő',
          description: 'Women\'s Hungarian Cup Quarter Finals',
          icon: '⚽'
        }
      ]
    }
  },
  methods: {
    navigateToPlayer(playerId) {
      window.location.href = `https://bannerse.com/${playerId}`;
    }
  }
}
</script>

<style scoped>
.player-list {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
  font-family: 'Poppins', Helvetica, Arial, sans-serif;
  min-height: 100vh;
  overflow-y: auto;
  box-sizing: border-box;
  background: #150032;
}

.player-list__header {
  text-align: center;
  margin-bottom: 1.5rem;
  padding-top: 1rem;
}

.player-list__header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 0.5rem;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.player-list__header p {
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.player-list__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.player-card {
  background: #45396D;
  border-radius: 16px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.player-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}

.player-card__content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.player-card__icon {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.player-card__icon .player-icon {
  font-size: 24px;
  color: white;
}

.player-card__info {
  flex: 1;
  min-width: 0;
}

.player-card__title {
  font-size: 1.25rem;
  font-weight: 700;
  color: white;
  margin: 0 0 0.5rem 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.player-card__description {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.95);
  margin: 0;
  line-height: 1.4;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.2);
}

.player-card__arrow {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.player-card__arrow .next-icon {
  font-size: 18px;
  color: white;
  font-weight: bold;
}


/* Custom scrollbar styling */
.player-list::-webkit-scrollbar {
  width: 8px;
}

.player-list::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 4px;
}

.player-list::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 4px;
}

.player-list::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.5);
}

@media (max-width: 768px) {
  .player-list {
    padding: 1rem;
  }

  .player-list__header h1 {
    font-size: 2rem;
  }

  .player-list__grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .player-card {
    padding: 1.25rem;
  }
}
</style>
