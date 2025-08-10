import countryFlags from './countryFlags';

export interface Country {
  code: string;
  name: string;
  flag: string;
}

export const countries: Country[] = [
  { code: 'AF', name: 'Afghanistan', flag: countryFlags['AF'] },
  { code: 'AL', name: 'Albania', flag: countryFlags['AL'] },
  { code: 'DZ', name: 'Algeria', flag: countryFlags['DZ'] },
  { code: 'AR', name: 'Argentina', flag: countryFlags['AR'] },
  { code: 'AU', name: 'Australia', flag: countryFlags['AU'] },
  { code: 'AT', name: 'Austria', flag: countryFlags['AT'] },
  { code: 'BE', name: 'Belgium', flag: countryFlags['BE'] },
  { code: 'BR', name: 'Brazil', flag: countryFlags['BR'] },
  { code: 'CA', name: 'Canada', flag: countryFlags['CA'] },
  { code: 'CN', name: 'China', flag: countryFlags['CN'] },
  { code: 'CO', name: 'Colombia', flag: countryFlags['CO'] },
  { code: 'HR', name: 'Croatia', flag: countryFlags['HR'] },
  { code: 'CZ', name: 'Czech Republic', flag: countryFlags['CZ'] },
  { code: 'DK', name: 'Denmark', flag: countryFlags['DK'] },
  { code: 'EG', name: 'Egypt', flag: countryFlags['EG'] },
  { code: 'FI', name: 'Finland', flag: countryFlags['FI'] },
  { code: 'FR', name: 'France', flag: countryFlags['FR'] },
  { code: 'DE', name: 'Germany', flag: countryFlags['DE'] },
  { code: 'GR', name: 'Greece', flag: countryFlags['GR'] },
  { code: 'HU', name: 'Hungary', flag: countryFlags['HU'] },
  { code: 'IN', name: 'India', flag: countryFlags['IN'] },
  { code: 'ID', name: 'Indonesia', flag: countryFlags['ID'] },
  { code: 'IE', name: 'Ireland', flag: countryFlags['IE'] },
  { code: 'IL', name: 'Israel', flag: countryFlags['IL'] },
  { code: 'IT', name: 'Italy', flag: countryFlags['IT'] },
  { code: 'JP', name: 'Japan', flag: countryFlags['JP'] },
  { code: 'KR', name: 'South Korea', flag: countryFlags['KR'] },
  { code: 'MX', name: 'Mexico', flag: countryFlags['MX'] },
  { code: 'NL', name: 'Netherlands', flag: countryFlags['NL'] },
  { code: 'NZ', name: 'New Zealand', flag: countryFlags['NZ'] },
  { code: 'NG', name: 'Nigeria', flag: countryFlags['NG'] },
  { code: 'NO', name: 'Norway', flag: countryFlags['NO'] },
  { code: 'PK', name: 'Pakistan', flag: countryFlags['PK'] },
  { code: 'PE', name: 'Peru', flag: countryFlags['PE'] },
  { code: 'PL', name: 'Poland', flag: countryFlags['PL'] },
  { code: 'PT', name: 'Portugal', flag: countryFlags['PT'] },
  { code: 'RO', name: 'Romania', flag: countryFlags['RO'] },
  { code: 'RU', name: 'Russia', flag: countryFlags['RU'] },
  { code: 'SA', name: 'Saudi Arabia', flag: countryFlags['SA'] },
  { code: 'RS', name: 'Serbia', flag: countryFlags['RS'] },
  { code: 'SG', name: 'Singapore', flag: countryFlags['SG'] },
  { code: 'ZA', name: 'South Africa', flag: countryFlags['ZA'] },
  { code: 'ES', name: 'Spain', flag: countryFlags['ES'] },
  { code: 'SE', name: 'Sweden', flag: countryFlags['SE'] },
  { code: 'CH', name: 'Switzerland', flag: countryFlags['CH'] },
  { code: 'TH', name: 'Thailand', flag: countryFlags['TH'] },
  { code: 'TR', name: 'Turkey', flag: countryFlags['TR'] },
  { code: 'UA', name: 'Ukraine', flag: countryFlags['UA'] },
  { code: 'AE', name: 'United Arab Emirates', flag: countryFlags['AE'] },
  { code: 'GB', name: 'United Kingdom', flag: countryFlags['GB'] },
  { code: 'US', name: 'United States', flag: countryFlags['US'] },
  { code: 'VN', name: 'Vietnam', flag: countryFlags['VN'] },
].sort((a, b) => a.name.localeCompare(b.name));

export const getCountryByCode = (code: string | null): Country | null => {
  if (!code) return null;
  return countries.find(country => country.code === code) || null;
};

export const getCountryName = (code: string | null): string => {
  const country = getCountryByCode(code);
  return country ? country.name : '';
};

export const getCountryFlag = (code: string | null): string => {
  const country = getCountryByCode(code);
  return country ? country.flag : '';
};
