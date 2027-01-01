/**
 * Release feature flags — keeps Abuja MVP (R1) lean while letting R2 screens
 * be previewed and gated cleanly from Profile.
 */
export const RELEASE_FLAGS = {
  // Release 1: Abuja MVP
  socialAndMusicLinks: true,
  multiSkillProfiles: true,
  abujaDiscovery: true,
  googleMapsPinConfirmation: true,
  digitalMusicianId: true,

  // Release 2: Community & Monetisation (Preview active)
  socialFeed: true,
  communitiesAndCollabRooms: true,
  paidMusicStore: true,
  digitalAssetsStore_LoopsStemsBeats: true,
  walletAndPayouts: true,

  // Release 2.5 / 3: Deferred
  realTimeLiveListeningRooms: false,
  pluginsSoftwareStore: false,
  nationwideStateCoordinators: false,
} as const;
