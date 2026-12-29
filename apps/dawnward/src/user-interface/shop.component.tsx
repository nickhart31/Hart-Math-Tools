import {IRun} from '../engine/run/IRun';
import {POTIONS} from '../engine/battle/Potion';
import RunService, {MAX_DECK_SIZE, SHOP_POTION_PRICE, SHOP_REMOVAL_PRICE} from '../engine/run/RunService';
import CardFace from './card-face.component';
import {cardClass} from './cardLook';
import GameButton from './game-button.component';
import Icon from './icon.component';
import {shopName} from './nodeLabels';
import {PotionImage} from './potion.component';
import {POTION_EFFECT, potionHelp} from './potionArt';
import {tip} from './tooltip';
import {GoldAmount} from './purse.component';
import './shop.component.css';
import {clickSound} from './sound';

interface IProps {
  readonly run: IRun;
  readonly onBuyCard: (index: number) => void;
  /** Opens the deck to pick the card the shop takes out. */
  readonly onBuyRemoval: () => void;
  readonly onBuyPotion: () => void;
  readonly onLeave: () => void;
}

/**
 * The wares and services laid out on either side of the shop, which stands front and
 * center in its picture: cards to buy on the left, the potion (when it has one), the card removal and the way out on the right,
 * above the shopkeeper. What was just bought shows under the status bar, clear of both.
 */
export default function Shop({run, onBuyCard, onBuyRemoval, onBuyPotion, onLeave}: IProps) {
  const shop = run.shop;
  if (!shop) { return null; }
  const full = RunService.deckFull(run);
  const removable = RunService.canRemoveCard(run);
  const removalNote = shop.removalSold
    ? 'Sold. One per shop.'
    : !removable ? 'Your deck is at its smallest.' : 'Take one card out of your deck';
  const potion = shop.potion;
  const potionNote = potion && (potion.sold
    ? 'Sold. One per shop.'
    : RunService.potionReplaced(run) === potion.kind ? 'You already carry one.'
      : POTION_EFFECT[potion.kind]);
  const replaced = potion && !potion.sold && RunService.potionReplaced(run);
  return (
    <>
      <section className='shop-panel shop-wares' aria-labelledby='shop-title'>
        <h2 id='shop-title'>{shopName(RunService.currentNode(run)?.background)}</h2>
        {full && <p className='shop-note'>Your deck is full ({MAX_DECK_SIZE} cards). Remove a card to make room.</p>}
        <ul className='shop-offers'>
          {shop.offers.map((offer, i) => (
            <li key={i} className='shop-offer'>
              {offer.sold
                ? <div className='shop-sold'>Sold</div>
                : (
                  // eslint-disable-next-line no-restricted-syntax -- one-off: a reward card, here for sale
                  <button
                    className='reward-card'
                    disabled={!RunService.canBuyCard(run, i)}
                    aria-label={`Buy ${offer.card.name} for ${offer.price} gold`}
                    // the purse's ka-ching is the sound of buying
                    onClick={() => onBuyCard(i)}
                  >
                    <div className={cardClass(offer.card)}><CardFace card={offer.card}/></div>
                    {/* the price tag hangs on the card's bottom edge, so it plainly belongs to this card */}
                    <span className={run.gold < offer.price ? 'shop-price-tag shop-price-short' : 'shop-price-tag'}>
                      <GoldAmount amount={offer.price}/>
                    </span>
                  </button>
                )}
            </li>
          ))}
        </ul>
      </section>
      {run.message && <p className='run-message shop-message' role='status'>{run.message}</p>}
      <section className='shop-panel shop-services' aria-label='Services'>
        {/* a shop saved before potions has none */}
        {potion && (
          // eslint-disable-next-line no-restricted-syntax -- one-off: a campfire-style choice card
          <button
            className='rest-choice shop-service shop-potion'
            disabled={!RunService.canBuyPotion(run)}
            onClick={onBuyPotion}
            {...tip(potionHelp(potion.kind), POTIONS[potion.kind].name)}
          >
            <PotionImage kind={potion.kind}/>
            <strong>{POTIONS[potion.kind].name}</strong>
            <span>{potionNote}</span>
            {replaced && replaced !== potion.kind && (
              <span className='shop-potion-swap'>
                Replaces your <PotionImage kind={replaced}/> {POTIONS[replaced].name.toLowerCase()}
              </span>
            )}
            {!potion.sold && (
              <span className={run.gold < SHOP_POTION_PRICE ? 'shop-price shop-price-short' : 'shop-price'}>
                <GoldAmount amount={SHOP_POTION_PRICE}/>
              </span>
            )}
          </button>
        )}
        {/* eslint-disable-next-line no-restricted-syntax -- one-off: a campfire-style choice card */}
        <button
          className='rest-choice shop-service shop-removal'
          disabled={!RunService.canBuyRemoval(run)}
          onClick={() => { clickSound(); onBuyRemoval(); }}
        >
          <Icon name='remove'/>
          <strong>Remove a card</strong>
          <span>{removalNote}</span>
          {!shop.removalSold && (
            <span className={run.gold < SHOP_REMOVAL_PRICE ? 'shop-price shop-price-short' : 'shop-price'}>
              <GoldAmount amount={SHOP_REMOVAL_PRICE}/>
            </span>
          )}
        </button>
        <GameButton className='shop-leave' variant='primary' size='large' onClick={() => { clickSound(); onLeave(); }}>
          Leave the shop
        </GameButton>
      </section>
    </>
  );
}
