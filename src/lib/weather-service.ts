/**
 * Weather Service using Open-Meteo API
 * Free and open-source weather API
 * Documentation: https://open-meteo.com/en/docs
 */

interface CurrentWeather {
  time: string;
  interval: number;
  temperature: number;
  windspeed: number;
  winddirection: number;
  is_day: number;
  weathercode: number;
}

interface HourlyWeather {
  time: string[];
  temperature_2m: number[];
  precipitation: number[];
}

interface DailyWeather {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
}

interface WeatherResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_weather: CurrentWeather;
  hourly: HourlyWeather;
  daily: DailyWeather;
}

interface WeatherCondition {
  code: number;
  description: string;
  icon: string;
  category: 'clear' | 'cloudy' | 'rainy' | 'snowy' | 'foggy' | 'stormy';
}

// Weather code mapping based on WMO Weather interpretation codes
const WEATHER_CODES: Record<number, WeatherCondition> = {
  0: { code: 0, description: 'Clear sky', icon: '☀️', category: 'clear' },
  1: { code: 1, description: 'Mainly clear', icon: '🌤️', category: 'clear' },
  2: { code: 2, description: 'Partly cloudy', icon: '⛅', category: 'cloudy' },
  3: { code: 3, description: 'Overcast', icon: '☁️', category: 'cloudy' },
  45: { code: 45, description: 'Fog', icon: '🌫️', category: 'foggy' },
  48: { code: 48, description: 'Depositing rime fog', icon: '🌫️', category: 'foggy' },
  51: { code: 51, description: 'Light drizzle', icon: '🌦️', category: 'rainy' },
  53: { code: 53, description: 'Moderate drizzle', icon: '🌦️', category: 'rainy' },
  55: { code: 55, description: 'Dense drizzle', icon: '🌧️', category: 'rainy' },
  56: { code: 56, description: 'Light freezing drizzle', icon: '🌨️', category: 'rainy' },
  57: { code: 57, description: 'Dense freezing drizzle', icon: '🌨️', category: 'rainy' },
  61: { code: 61, description: 'Slight rain', icon: '🌦️', category: 'rainy' },
  63: { code: 63, description: 'Moderate rain', icon: '🌧️', category: 'rainy' },
  65: { code: 65, description: 'Heavy rain', icon: '🌧️', category: 'rainy' },
  66: { code: 66, description: 'Light freezing rain', icon: '🌨️', category: 'rainy' },
  67: { code: 67, description: 'Heavy freezing rain', icon: '🌨️', category: 'rainy' },
  71: { code: 71, description: 'Slight snow fall', icon: '🌨️', category: 'snowy' },
  73: { code: 73, description: 'Moderate snow fall', icon: '❄️', category: 'snowy' },
  75: { code: 75, description: 'Heavy snow fall', icon: '❄️', category: 'snowy' },
  77: { code: 77, description: 'Snow grains', icon: '🌨️', category: 'snowy' },
  80: { code: 80, description: 'Slight rain showers', icon: '🌦️', category: 'rainy' },
  81: { code: 81, description: 'Moderate rain showers', icon: '🌧️', category: 'rainy' },
  82: { code: 82, description: 'Violent rain showers', icon: '⛈️', category: 'stormy' },
  85: { code: 85, description: 'Slight snow showers', icon: '🌨️', category: 'snowy' },
  86: { code: 86, description: 'Heavy snow showers', icon: '❄️', category: 'snowy' },
  95: { code: 95, description: 'Thunderstorm', icon: '⛈️', category: 'stormy' },
  96: { code: 96, description: 'Thunderstorm with slight hail', icon: '⛈️', category: 'stormy' },
  99: { code: 99, description: 'Thunderstorm with heavy hail', icon: '⛈️', category: 'stormy' }
};

export interface FormattedWeatherData {
  current: {
    temperature: number;
    description: string;
    icon: string;
    windSpeed: number;
    windDirection: number;
    isDay: boolean;
    category: string;
    time: string;
  };
  hourly: Array<{
    time: string;
    temperature: number;
    precipitation: number;
    hour: string;
  }>;
  daily: Array<{
    date: string;
    day: string;
    maxTemp: number;
    minTemp: number;
    icon: string;
  }>;
  location: {
    latitude: number;
    longitude: number;
    elevation: number;
    timezone: string;
  };
}

class WeatherService {
  private baseUrl = 'https://api.open-meteo.com/v1/forecast';

  /**
   * Fetch weather data for a specific location
   */
  async getWeatherData(latitude: number, longitude: number): Promise<FormattedWeatherData> {
    try {
      const params = new URLSearchParams({
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        current_weather: 'true',
        hourly: 'temperature_2m,precipitation',
        daily: 'temperature_2m_max,temperature_2m_min',
        timezone: 'auto'
      });

      const response = await fetch(`${this.baseUrl}?${params}`);
      
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status} ${response.statusText}`);
      }

      const data: WeatherResponse = await response.json();
      return this.formatWeatherData(data);
    } catch (error) {
      console.error('Failed to fetch weather data:', error);
      throw new Error('Unable to fetch weather information. Please try again later.');
    }
  }

  /**
   * Format raw API response into a more usable structure
   */
  private formatWeatherData(data: WeatherResponse): FormattedWeatherData {
    const weatherCondition = WEATHER_CODES[data.current_weather.weathercode] || WEATHER_CODES[0];
    
    // Get next 24 hours of hourly data
    const next24Hours = data.hourly.time.slice(0, 24).map((time, index) => ({
      time,
      temperature: data.hourly.temperature_2m[index],
      precipitation: data.hourly.precipitation[index],
      hour: new Date(time).toLocaleTimeString('en', { 
        hour: 'numeric', 
        hour12: true 
      })
    }));

    // Get next 7 days of daily data
    const next7Days = data.daily.time.map((date, index) => ({
      date,
      day: new Date(date).toLocaleDateString('en', { weekday: 'short' }),
      maxTemp: data.daily.temperature_2m_max[index],
      minTemp: data.daily.temperature_2m_min[index],
      icon: this.getDayIcon(date, index === 0)
    }));

    return {
      current: {
        temperature: Math.round(data.current_weather.temperature),
        description: weatherCondition.description,
        icon: weatherCondition.icon,
        windSpeed: Math.round(data.current_weather.windspeed),
        windDirection: data.current_weather.winddirection,
        isDay: data.current_weather.is_day === 1,
        category: weatherCondition.category,
        time: new Date(data.current_weather.time).toLocaleString()
      },
      hourly: next24Hours,
      daily: next7Days,
      location: {
        latitude: data.latitude,
        longitude: data.longitude,
        elevation: data.elevation,
        timezone: data.timezone
      }
    };
  }

  /**
   * Get appropriate icon for daily forecast
   */
  private getDayIcon(date: string, isToday: boolean): string {
    if (isToday) return '📍'; // Today marker
    
    const dayOfYear = Math.floor((new Date(date).getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    
    // Seasonal icons (approximate)
    if (dayOfYear < 80 || dayOfYear > 350) return '❄️'; // Winter
    if (dayOfYear < 172) return '🌸'; // Spring  
    if (dayOfYear < 265) return '☀️'; // Summer
    return '🍂'; // Autumn
  }

  /**
   * Get wind direction as compass bearing
   */
  getWindDirection(degrees: number): string {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  }

  /**
   * Get background gradient class based on weather category with theme support
   */
  getWeatherGradient(category: string, isDay: boolean, isDarkMode: boolean = false): string {
    if (isDarkMode) {
      const darkGradients = {
        clear: isDay ? 'from-blue-600 via-blue-700 to-blue-800' : 'from-indigo-900 via-purple-900 to-black',
        cloudy: 'from-gray-700 via-gray-800 to-gray-900',
        rainy: 'from-gray-800 via-blue-900 to-slate-900',
        snowy: 'from-blue-800 via-blue-900 to-indigo-900',
        foggy: 'from-gray-600 via-gray-700 to-gray-800',
        stormy: 'from-gray-900 via-purple-950 to-black'
      };
      return darkGradients[category as keyof typeof darkGradients] || darkGradients.clear;
    }
    
    const lightGradients = {
      clear: isDay ? 'from-blue-400 via-blue-500 to-blue-600' : 'from-indigo-700 via-purple-800 to-gray-800',
      cloudy: isDay ? 'from-gray-400 via-gray-500 to-gray-600' : 'from-gray-600 via-gray-700 to-gray-800',
      rainy: 'from-gray-500 via-blue-600 to-blue-700',
      snowy: 'from-blue-300 via-blue-400 to-blue-500',
      foggy: 'from-gray-400 via-gray-500 to-gray-600',
      stormy: 'from-gray-700 via-purple-800 to-gray-800'
    };
    return lightGradients[category as keyof typeof lightGradients] || lightGradients.clear;
  }

  /**
   * Get text color class based on weather category and theme
   */
  getWeatherTextColor(category: string, isDarkMode: boolean = false): string {
    // Most weather backgrounds are dark enough to warrant white text
    return 'text-white';
  }

  /**
   * Get theme-aware card styles
   */
  getCardStyles(isDarkMode: boolean): string {
    return isDarkMode 
      ? 'bg-gray-800 border-gray-700 text-white' 
      : 'bg-white border-gray-200 text-gray-900';
  }

  /**
   * Get theme-aware accent styles
   */
  getAccentStyles(color: string, isDarkMode: boolean): string {
    const lightStyles = {
      blue: 'bg-blue-50 border-blue-200 text-blue-900',
      green: 'bg-green-50 border-green-200 text-green-900',
      gray: 'bg-gray-50 border-gray-200 text-gray-900',
      orange: 'bg-orange-50 border-orange-200 text-orange-900'
    };
    
    const darkStyles = {
      blue: 'bg-blue-900/30 border-blue-700 text-blue-100',
      green: 'bg-green-900/30 border-green-700 text-green-100', 
      gray: 'bg-gray-700/50 border-gray-600 text-gray-100',
      orange: 'bg-orange-900/30 border-orange-700 text-orange-100'
    };

    return isDarkMode 
      ? darkStyles[color as keyof typeof darkStyles] || darkStyles.gray
      : lightStyles[color as keyof typeof lightStyles] || lightStyles.gray;
  }
}

// Export singleton instance
export const weatherService = new WeatherService();
export default weatherService;
