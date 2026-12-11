import React, { useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Empty,
  Input,
  MessagePlugin,
  Pagination,
  Radio,
  Select,
  Space,
  Table,
  Tag,
} from 'tdesign-react';
import { CURRENT_USER_ID, MOCK_OPS_HISTORY_ITEMS } from '../mock/opsHistoryMock';
import {
  DraftStatus,
  FeatureType,
  InputSnapshot,
  OpsHistoryItem,
  ScopeMode,
  TaskStatus,
  UserRole,
} from '../types/opsHistory';

const TASK_STATUS_THEME: Record<TaskStatus, 'default' | 'primary' | 'success' | 'danger' | 'warning'> = {
  排队中: 'default',
  生成中: 'primary',
  已成草稿: 'success',
  失败: 'danger',
  已取消: 'warning',
};

const DRAFT_STATUS_THEME: Record<DraftStatus, 'default' | 'primary' | 'success' | 'danger' | 'warning'> = {
  待复核: 'warning',
  待审批: 'primary',
  已生效: 'success',
  已驳回: 'danger',
  已撤回: 'default',
  已过期: 'default',
  '-': 'default',
};

export interface OpsHistoryPageProps {
  role?: UserRole;
  initialItems?: OpsHistoryItem[];
  initialScope?: ScopeMode;
  onNavigate?: (path: string, prefill?: InputSnapshot) => void;
}

export function OpsHistoryPage({
  role = 'ops_staff',
  initialItems = MOCK_OPS_HISTORY_ITEMS,
  initialScope = 'mine',
  onNavigate,
}: OpsHistoryPageProps) {
  const [items, setItems] = useState<OpsHistoryItem[]>(initialItems);
  const [featureFilter, setFeatureFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [timeRange, setTimeRange] = useState<string>('ALL');
  const [keyword, setKeyword] = useState<string>('');
  const [scope, setScope] = useState<ScopeMode>(role === 'ops_supervisor' ? initialScope : 'mine');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [activeNav, setActiveNav] = useState<{ path: string; prefill?: InputSnapshot } | null>(null);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (role !== 'ops_supervisor' || scope === 'mine') {
        if (item.ownerId !== CURRENT_USER_ID) return false;
      }
      if (featureFilter !== 'ALL' && item.feature !== featureFilter) return false;
      if (statusFilter !== 'ALL' && item.taskStatus !== statusFilter) return false;
      if (timeRange === 'TODAY' && !item.createdAt.startsWith('2026-12-10')) return false;
      if (timeRange === 'LAST_3_DAYS' && item.createdAt < '2026-12-08') return false;
      if (keyword.trim() && !item.title.includes(keyword.trim())) return false;
      return true;
    });
  }, [items, role, scope, featureFilter, statusFilter, timeRange, keyword]);

  const pagedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, currentPage, pageSize]);

  const handleNavigate = (path: string, prefill?: InputSnapshot) => {
    setActiveNav({ path, prefill });
    onNavigate?.(path, prefill);
  };

  const handleCancelTask = (id: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, taskStatus: '已取消' } : it))
    );
    MessagePlugin.info(`已取消任务 ${id}`);
  };

  const handleRetrySegments = (id: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, taskStatus: '生成中' } : it))
    );
    MessagePlugin.success(`已重新调度失败分段：${id}`);
  };

  if (activeNav) {
    return (
      <div style={{ maxWidth: 1080, margin: '0 auto', padding: '20px 24px' }}>
        <Card
          title={`已跳转目标面板：${activeNav.path}`}
          actions={
            <Button variant="outline" onClick={() => setActiveNav(null)}>
              返回生成历史
            </Button>
          }
          bordered
        >
          {activeNav.prefill ? (
            <Space direction="vertical" style={{ width: '100%' }}>
              <Alert theme="info" message="已携带输入快照自动预填表单" />
              <div>
                <div>预填标题：</div>
                <Input value={activeNav.prefill.title} readonly />
              </div>
              <div>
                <div>预填类型/渠道：</div>
                <Input value={activeNav.prefill.targetChannelOrType} readonly />
              </div>
              <div>
                <div>预填补充说明：</div>
                <Input value={activeNav.prefill.promptNotes} readonly />
              </div>
            </Space>
          ) : (
            <Alert theme="success" message={`正在打开复核草稿页面：${activeNav.path}`} />
          )}
        </Card>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 24px 48px' }}>
      <Card
        title="工作台运营辅助生成历史（/workbench/ops/history）"
        subtitle={`当前视角：${role === 'ops_supervisor' ? '运营主管' : '普通运营员工'}`}
        bordered
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <Select
              aria-label="筛选功能"
              value={featureFilter}
              onChange={(v) => {
                setFeatureFilter(String(v));
                setCurrentPage(1);
              }}
              style={{ width: 160 }}
              options={[
                { label: '全部功能', value: 'ALL' },
                { label: '活动策划方案', value: '活动策划方案' },
                { label: '渠道文案', value: '渠道文案' },
                { label: '会后总结', value: '会后总结' },
              ]}
            />
            <Select
              aria-label="筛选任务状态"
              value={statusFilter}
              onChange={(v) => {
                setStatusFilter(String(v));
                setCurrentPage(1);
              }}
              style={{ width: 150 }}
              options={[
                { label: '全部任务状态', value: 'ALL' },
                { label: '排队中', value: '排队中' },
                { label: '生成中', value: '生成中' },
                { label: '已成草稿', value: '已成草稿' },
                { label: '失败', value: '失败' },
                { label: '已取消', value: '已取消' },
              ]}
            />
            <Select
              aria-label="筛选时间范围"
              value={timeRange}
              onChange={(v) => {
                setTimeRange(String(v));
                setCurrentPage(1);
              }}
              style={{ width: 150 }}
              options={[
                { label: '全部时间', value: 'ALL' },
                { label: '今日', value: 'TODAY' },
                { label: '近 3 天', value: 'LAST_3_DAYS' },
              ]}
            />
            <Input
              placeholder="搜索标题关键字"
              value={keyword}
              onChange={(v) => {
                setKeyword(String(v));
                setCurrentPage(1);
              }}
              style={{ width: 200 }}
            />
            {role === 'ops_supervisor' && (
              <Radio.Group
                variant="default-filled"
                value={scope}
                onChange={(v) => {
                  setScope(v as ScopeMode);
                  setCurrentPage(1);
                }}
              >
                <Radio.Button value="mine">我的</Radio.Button>
                <Radio.Button value="site_all">本 site 全部</Radio.Button>
              </Radio.Group>
            )}
          </div>

          {pagedItems.length === 0 ? (
            <Empty description="暂无符合条件的运营辅助生成记录" />
          ) : (
            <Table
              rowKey="id"
              data={pagedItems}
              bordered
              stripe
              columns={[
                { colKey: 'feature', title: '功能', width: 130 },
                {
                  colKey: 'title',
                  title: '标题',
                  cell: ({ row }) => (
                    <div>
                      <div>{row.title}</div>
                      {scope === 'site_all' && (
                        <div style={{ fontSize: 12, color: '#666' }}>发起人：{row.ownerName}</div>
                      )}
                    </div>
                  ),
                },
                {
                  colKey: 'taskStatus',
                  title: '任务状态',
                  width: 110,
                  cell: ({ row }) => (
                    <Tag theme={TASK_STATUS_THEME[row.taskStatus]} variant="light">
                      {row.taskStatus}
                    </Tag>
                  ),
                },
                {
                  colKey: 'draftStatus',
                  title: '草稿状态',
                  width: 110,
                  cell: ({ row }) =>
                    row.draftStatus === '-' ? (
                      <span>-</span>
                    ) : (
                      <Tag theme={DRAFT_STATUS_THEME[row.draftStatus]} variant="outline">
                        {row.draftStatus}
                      </Tag>
                    ),
                },
                { colKey: 'createdAt', title: '发起时间', width: 165 },
                {
                  colKey: 'durationSeconds',
                  title: '耗时',
                  width: 85,
                  cell: ({ row }) =>
                    row.durationSeconds === null ? '-' : `${row.durationSeconds}s`,
                },
                {
                  colKey: 'actions',
                  title: '操作',
                  width: 280,
                  cell: ({ row }) => (
                    <Space size="small" breakLine>
                      {row.draftId && (
                        <Button
                          size="small"
                          variant="text"
                          theme="primary"
                          onClick={() => handleNavigate(`/workbench/ai-review/${row.draftId}`)}
                        >
                          查看草稿
                        </Button>
                      )}
                      {(row.taskStatus === '排队中' || row.taskStatus === '生成中') && (
                        <Button
                          size="small"
                          variant="text"
                          theme="danger"
                          onClick={() => handleCancelTask(row.id)}
                        >
                          取消
                        </Button>
                      )}
                      {row.feature === '会后总结' && row.taskStatus === '失败' && (
                        <Button
                          size="small"
                          variant="text"
                          theme="warning"
                          onClick={() => handleRetrySegments(row.id)}
                        >
                          重试失败分段
                        </Button>
                      )}
                      <Button
                        size="small"
                        variant="text"
                        theme="default"
                        onClick={() => handleNavigate(row.targetPanelPath, row.inputSnapshot)}
                      >
                        重新生成
                      </Button>
                    </Space>
                  ),
                },
              ]}
            />
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Pagination
              total={filteredItems.length}
              current={currentPage}
              pageSize={pageSize}
              onCurrentChange={(p) => setCurrentPage(p)}
              onPageSizeChange={(s) => {
                setPageSize(s);
                setCurrentPage(1);
              }}
            />
          </div>
        </Space>
      </Card>
    </div>
  );
}
