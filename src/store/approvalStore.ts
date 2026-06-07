import { create } from 'zustand';
import type { Approval, DispatchPlan, ApprovalType, User } from '../../shared/types';
import { api } from '../utils/api';

export type ApprovalTab = 'pending' | 'initiated' | 'completed';

interface ApprovalState {
  approvals: Approval[];
  selectedApprovalId: string | null;
  activeTab: ApprovalTab;
  loading: boolean;
  showCreateForm: boolean;
  currentUser: User | null;
  alertIdForApproval: string | null;

  setActiveTab: (tab: ApprovalTab) => void;
  selectApproval: (approvalId: string | null) => void;
  setShowCreateForm: (show: boolean, alertId?: string) => void;
  fetchApprovals: () => Promise<void>;
  fetchApprovalDetail: (approvalId: string) => Promise<void>;
  createApproval: (data: {
    alertId: string;
    type: ApprovalType;
    dispatchPlan: DispatchPlan;
  }) => Promise<void>;
  approveApproval: (approvalId: string, comment?: string) => Promise<void>;
  rejectApproval: (approvalId: string, comment?: string) => Promise<void>;
  setCurrentUser: (user: User | null) => void;
}

export const useApprovalStore = create<ApprovalState>((set, get) => ({
  approvals: [],
  selectedApprovalId: null,
  activeTab: 'pending',
  loading: false,
  showCreateForm: false,
  currentUser: null,
  alertIdForApproval: null,

  setActiveTab: (tab) => {
    set({ activeTab: tab });
  },

  selectApproval: (approvalId) => {
    set({ selectedApprovalId: approvalId });
  },

  setShowCreateForm: (show, alertId) => {
    set({
      showCreateForm: show,
      alertIdForApproval: alertId ?? null,
    });
  },

  fetchApprovals: async () => {
    set({ loading: true });
    try {
      const approvals = await api.getApprovals();
      set({ approvals, loading: false });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  fetchApprovalDetail: async (approvalId) => {
    set({ loading: true });
    try {
      const approval = await api.getApproval(approvalId);
      set((state) => ({
        approvals: state.approvals.map((a) =>
          a.id === approvalId ? approval : a
        ),
        loading: false,
      }));
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  createApproval: async (data) => {
    const { currentUser } = get();
    if (!currentUser) {
      throw new Error('未登录');
    }

    set({ loading: true });
    try {
      const approval = await api.createApproval({
        ...data,
        applicant: currentUser.name,
      });
      set((state) => ({
        approvals: [approval, ...state.approvals],
        showCreateForm: false,
        alertIdForApproval: null,
        loading: false,
      }));
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  approveApproval: async (approvalId, comment) => {
    const { currentUser, approvals } = get();
    if (!currentUser) {
      throw new Error('未登录');
    }

    const approval = approvals.find((a) => a.id === approvalId);
    if (!approval) {
      throw new Error('审批不存在');
    }

    set({ loading: true });
    try {
      const updated = await api.approveApproval(approvalId, {
        step: approval.currentStep,
        approver: currentUser.name,
        role: currentUser.role,
        comment,
      });
      set((state) => ({
        approvals: state.approvals.map((a) =>
          a.id === approvalId ? updated : a
        ),
        loading: false,
      }));
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  rejectApproval: async (approvalId, comment) => {
    const { currentUser, approvals } = get();
    if (!currentUser) {
      throw new Error('未登录');
    }

    const approval = approvals.find((a) => a.id === approvalId);
    if (!approval) {
      throw new Error('审批不存在');
    }

    set({ loading: true });
    try {
      const updated = await api.rejectApproval(approvalId, {
        step: approval.currentStep,
        approver: currentUser.name,
        role: currentUser.role,
        comment,
      });
      set((state) => ({
        approvals: state.approvals.map((a) =>
          a.id === approvalId ? updated : a
        ),
        loading: false,
      }));
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  setCurrentUser: (user) => {
    set({ currentUser: user });
  },
}));
