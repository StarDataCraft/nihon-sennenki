/** 五段階のヒント。使っても点や報酬は変わらない。段階は必ず一つずつ進む */
export const STAGES = 5;
export interface HintState { stage: number; offered: boolean }
export const noHint = (): HintState => ({ stage: 0, offered: false });
export const raise = (h: HintState): HintState => ({ stage: Math.min(STAGES, h.stage + 1), offered: false });
/** つまずきが続いたときに、支援を申し出るか */
export const shouldOffer = (miss: number, h: HintState) => miss >= 3 && h.stage < STAGES && !h.offered;
export const showsTarget = (h: HintState) => h.stage >= 3; // 三段階目から、次に見る場所を明るくする
export const demoSteps = (remaining: number) => Math.max(1, Math.min(6, Math.ceil(remaining / 3))); // 四段階目で実演する手数
