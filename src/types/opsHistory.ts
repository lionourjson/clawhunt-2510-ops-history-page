export type FeatureType = '活动策划方案' | '渠道文案' | '会后总结';

export type TaskStatus = '排队中' | '生成中' | '已成草稿' | '失败' | '已取消';

export type DraftStatus =
  | '待复核'
  | '待审批'
  | '已生效'
  | '已驳回'
  | '已撤回'
  | '已过期'
  | '-';

export type UserRole = 'ops_staff' | 'ops_supervisor';

export type ScopeMode = 'mine' | 'site_all';

export interface InputSnapshot {
  title: string;
  targetChannelOrType: string;
  promptNotes: string;
}

export interface OpsHistoryItem {
  id: string;
  feature: FeatureType;
  targetPanelPath: string;
  title: string;
  taskStatus: TaskStatus;
  draftStatus: DraftStatus;
  draftId: string | null;
  createdAt: string;
  durationSeconds: number | null;
  ownerId: string;
  ownerName: string;
  inputSnapshot: InputSnapshot;
}
