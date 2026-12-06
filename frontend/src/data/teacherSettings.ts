export interface Profile {
  firstName: string
  lastName: string
  email: string
}

export interface NotificationPrefs {
  examUpdatesEmail: boolean
  flaggedEventAlerts: boolean
}

export interface MonitoringPrefs {
  soundOnAlert: boolean
  groupRepeatedEvents: boolean
}
