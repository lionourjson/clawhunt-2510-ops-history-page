import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { OpsHistoryPage } from './OpsHistoryPage';

describe('OpsHistoryPage', () => {
  it('1. 列表包含全部 5 种任务状态标签与 6 种草稿状态标签', () => {
    render(<OpsHistoryPage role="ops_staff" />);

    for (const st of ['排队中', '生成中', '已成草稿', '失败', '已取消']) {
      expect(screen.getAllByText(st).length).toBeGreaterThanOrEqual(1);
    }
    for (const ds of ['待复核', '待审批', '已生效', '已驳回', '已撤回', '已过期']) {
      expect(screen.getAllByText(ds).length).toBeGreaterThanOrEqual(1);
    }
  });

  it('2. 「取消」按钮只在排队中与生成中的行显示', () => {
    render(<OpsHistoryPage role="ops_staff" />);

    const rows = screen.getAllByRole('row');
    // 表头 + 10 行数据
    const dataRows = rows.slice(1);
    expect(dataRows.length).toBe(10);

    for (const row of dataRows) {
      const text = row.textContent || '';
      const cancelBtn = within(row).queryByText('取消');
      if (text.includes('排队中') || text.includes('生成中')) {
        expect(cancelBtn).not.toBeNull();
      } else {
        expect(cancelBtn).toBeNull();
      }
    }
  });

  it('3. 点击「重新生成」后跳转到对应功能面板且表单已预填', () => {
    const onNavigate = vi.fn();
    render(<OpsHistoryPage role="ops_staff" onNavigate={onNavigate} />);

    const regenButtons = screen.getAllByText('重新生成');
    fireEvent.click(regenButtons[0]);

    expect(onNavigate).toHaveBeenCalledWith(
      '/workbench/ops/meeting-summary',
      expect.objectContaining({
        title: '智能制造产业对接复盘会（虚构）',
        targetChannelOrType: '产业对接会',
      })
    );
    expect(screen.getByText('已跳转目标面板：/workbench/ops/meeting-summary')).toBeInTheDocument();
    expect(screen.getByDisplayValue('智能制造产业对接复盘会（虚构）')).toBeInTheDocument();
    expect(screen.getByDisplayValue('产业对接会')).toBeInTheDocument();
  });

  it('4. 普通员工视图不显示「本 site 全部」切换，主管视图显示并可切换', () => {
    const staffView = render(<OpsHistoryPage role="ops_staff" />);
    expect(screen.queryByText('本 site 全部')).toBeNull();
    staffView.unmount();

    render(<OpsHistoryPage role="ops_supervisor" initialScope="mine" />);
    expect(screen.getByText('本 site 全部')).toBeInTheDocument();
    expect(screen.queryByText('同会所其他同事发起的产业峰会方案（虚构）')).toBeNull();

    fireEvent.click(screen.getByText('本 site 全部'));
    expect(screen.getByText('同会所其他同事发起的产业峰会方案（虚构）')).toBeInTheDocument();
  });
});
