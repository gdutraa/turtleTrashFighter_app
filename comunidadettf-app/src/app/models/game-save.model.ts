// Espelha GameSaveResponse do backend (br.cefetmg.comunidadettf.dto.save)
export interface GameSaveResponse {
  slotIndex: number;
  slotName: string;
  selectedCharacter: string;
  playTutorial: boolean;
  difficulty: string;
  sceneName: string;
  checkpointId: string;
  checkpoint: number;
  collectedIdsJson: string;
  deadEnemyIdsJson: string;
  completionPercent: number;
  qttAppleCollected: number;
  qttGlassCollected: number;
  qttPlasticCollected: number;
  qttElectronicsCollected: number;
  qttPaperCollected: number;
  qttMetalCollected: number;
  score: number;
  lastSavedAtUtc: string;
  maxHealth: number;
  currentHealth: number;
  deathCount: number;
}
