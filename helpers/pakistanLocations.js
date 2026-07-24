/** Pakistan provinces / territories + major cities for checkout dropdowns */

export const PAKISTAN_COUNTRY = "Pakistan";

export const PAKISTAN_STATES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu & Kashmir",
];

export const PAKISTAN_CITIES_BY_STATE = {
  Punjab: [
    "Lahore",
    "Faisalabad",
    "Rawalpindi",
    "Multan",
    "Gujranwala",
    "Sialkot",
    "Bahawalpur",
    "Sargodha",
    "Sheikhupura",
    "Jhang",
    "Gujrat",
    "Sahiwal",
    "Okara",
    "Kasur",
    "Rahim Yar Khan",
    "Dera Ghazi Khan",
    "Wah Cantonment",
    "Chiniot",
    "Kamoke",
    "Hafizabad",
    "Other",
  ],
  Sindh: [
    "Karachi",
    "Hyderabad",
    "Sukkur",
    "Larkana",
    "Nawabshah",
    "Mirpur Khas",
    "Jacobabad",
    "Shikarpur",
    "Khairpur",
    "Dadu",
    "Thatta",
    "Other",
  ],
  "Khyber Pakhtunkhwa": [
    "Peshawar",
    "Mardan",
    "Abbottabad",
    "Swat (Mingora)",
    "Kohat",
    "Dera Ismail Khan",
    "Charsadda",
    "Nowshera",
    "Mansehra",
    "Bannu",
    "Other",
  ],
  Balochistan: [
    "Quetta",
    "Gwadar",
    "Turbat",
    "Khuzdar",
    "Chaman",
    "Sibi",
    "Zhob",
    "Other",
  ],
  "Islamabad Capital Territory": ["Islamabad", "Other"],
  "Gilgit-Baltistan": ["Gilgit", "Skardu", "Hunza", "Other"],
  "Azad Jammu & Kashmir": ["Muzaffarabad", "Mirpur", "Rawalakot", "Other"],
};

export const getCitiesForState = (state) =>
  PAKISTAN_CITIES_BY_STATE[state] || [];
