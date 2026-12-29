import IBattle from '../engine/battle/IBattle';
import {ICard} from '../engine/battle/ICard';
import {IHero} from '../engine/data/Heroes';
import {IRun} from '../engine/run/IRun';
import RunService from '../engine/run/RunService';

export type RunAction =
  | {readonly type: 'CHOOSE_BOUNTY', readonly bountyId: string}
  | {readonly type: 'CHOOSE_NODE', readonly nodeId: string}
  | {readonly type: 'FINISH_BATTLE', readonly battle: IBattle}
  | {readonly type: 'CHOOSE_REWARD', readonly card?: ICard}
  | {readonly type: 'COLLECT_BOUNTY', readonly card?: ICard}
  | {readonly type: 'REST'}
  | {readonly type: 'REMOVE_CARD', readonly cardName: string}
  | {readonly type: 'BUY_CARD', readonly index: number}
  | {readonly type: 'BUY_REMOVAL', readonly cardName: string}
  | {readonly type: 'BUY_POTION'}
  | {readonly type: 'LEAVE_SHOP'}
  | {readonly type: 'HIRE', readonly hero: IHero}
  | {readonly type: 'POST_NEW_BOARD'};

export function runReducer(run: IRun, action: RunAction): IRun {
  switch (action.type) {
    case 'CHOOSE_BOUNTY':
      return RunService.chooseBounty(run, action.bountyId);
    case 'CHOOSE_NODE':
      return RunService.chooseNode(run, action.nodeId);
    case 'FINISH_BATTLE':
      return RunService.finishBattle(run, action.battle);
    case 'CHOOSE_REWARD':
      return RunService.chooseReward(run, action.card);
    case 'COLLECT_BOUNTY':
      return RunService.collectBounty(run, action.card);
    case 'REST':
      return RunService.rest(run);
    case 'REMOVE_CARD':
      return RunService.removeCard(run, action.cardName);
    case 'BUY_CARD':
      return RunService.buyCard(run, action.index);
    case 'BUY_REMOVAL':
      return RunService.buyRemoval(run, action.cardName);
    case 'BUY_POTION':
      return RunService.buyPotion(run);
    case 'LEAVE_SHOP':
      return RunService.leaveShop(run);
    case 'HIRE':
      return RunService.hire(run, action.hero);
    case 'POST_NEW_BOARD':
      return RunService.postNewBoard(run);
    default:
      return run;
  }
}
