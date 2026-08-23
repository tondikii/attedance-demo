/**
 * Navigation param list for the mobile app (2B.1 redesign).
 * Bottom tabs: Beranda, Riwayat, Ajukan, Notifikasi, Profil.
 * Stack: auth + detail screens.
 */

export type RootStackParamList = {
  Login: undefined;
  AcceptInvite: undefined;
  ForgotPassword: undefined;
  ResetPassword: undefined;
  MainTabs: undefined;
  LeaveForm: undefined;
  CorrectionForm: undefined;
  HistoryDetail: { date: string };
  Help: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  HistoryTab: undefined;
  RequestTab: undefined;
  NotificationsTab: undefined;
  ProfileTab: undefined;
};