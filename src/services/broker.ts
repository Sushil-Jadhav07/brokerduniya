import { store } from "@/lib/store";
import { uid } from "@/lib/utils";
import type { Agent } from "@/types";
export const brokerService = {
  updateProfile: (id: string, patch: Partial<Agent>) => store.update((d) => { Object.assign(d.agents.find((a) => a.id === id)!, patch); }),
  /** No payment happens: this writes a demo transaction and switches the plan. */
  subscribe: (id: string, planId: string, method: string) => store.update((d) => {
    const plan = d.plans.find((p) => p.id === planId)!; d.agents.find((a) => a.id === id)!.planId = planId;
    d.transactions.unshift({ id: `TXN-${uid("").slice(1, 9).toUpperCase()}`, agentId: id, planId, plan: plan.name, amount: plan.price, status: "Paid", method: `${method} (demo)`, createdAt: new Date().toISOString() });
  }),
};
