import {Weather} from '../engine/data/Backgrounds';
import './weather.css';

/**
 * Rain or light snow falling, or sand blowing, over a battle's background, behind the fighters
 * and cards (see weather.css). Two layers move at different speeds, the far one finer and slower,
 * for a little depth. Snow's layers each sit in a drift that sways them side to side.
 */
export default function WeatherComponent({weather}: {weather: Weather}) {
  return (
    <div className={`weather weather-${weather}`} aria-hidden='true'>
      {weather === 'snow'
        ? (
          <>
            <div className='weather-drift'><div className='weather-layer weather-far'/></div>
            <div className='weather-drift'><div className='weather-layer weather-near'/></div>
          </>
        )
        : (
          <>
            <div className='weather-layer weather-far'/>
            <div className='weather-layer weather-near'/>
          </>
        )}
    </div>
  );
}
