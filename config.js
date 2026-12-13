/* =====================================================================
   BOWL POOL CONFIG  — the only file you normally need to edit
   ===================================================================== */
window.POOL = {
  title: "30th Annual Cap Engquist Memorial Bowl Pool 2026/2027",

  // Paste your Google Apps Script "Web app" URL here (ends in /exec).
  // Leave blank to run the site in DEMO mode with fake data.
  apiUrl: "https://script.google.com/macros/s/AKfycbzafXV09F3-1m_j5PI4MXGY3xMAiweALY4a1DdDD49mCBiIawzQcNVbYTLu0rwRkiA1Fg/exec",

  // THE deadline. Everything locks at this moment (no late entries, no changes),
  // and picks + standings become visible. Must match CUTOFF_ISO in Code.gs.
  // 2026-12-18T16:00:00Z = Fri Dec 18, 8:00 AM Pacific = Boca Raton Bowl kickoff.
  cutoff: "2026-12-18T16:00:00Z",
  cutoffNote: "Boca Raton Bowl kickoff",

  entryFee: 20,
  payouts: [60, 20, 10, 6, 4],            // % of pot for 1st..5th
  payment: "$20 via PayPal @mickdeines or Venmo @Mick-Deines",
  contact: "mickdeines8@gmail.com",

  // CFP bracket points per correct pick, by round
  cfpPoints: { r1: 2, qf: 4, sf: 6, champ: 8 },

  // Bowls in form order. spread = points added to the underdog.
  // ESPN line rounded to the "more interesting" half point. Edit freely.
  // id = ESPN game id (used to pull scores automatically - don't change).
  bowls: [
    {"id": "401874405", "bowl": "Boca Raton Bowl", "kickoff": "2026-12-18T16:00Z", "spread": 2.5, "points": 1, "fav": {"id": "41", "name": "UConn", "abbr": "CONN", "rec": "7-5"}, "dog": {"id": "2226", "name": "FAU", "abbr": "FAU", "rec": "8-4"}},
    {"id": "401874406", "bowl": "Gasparilla Bowl", "kickoff": "2026-12-18T19:30Z", "spread": 13.5, "points": 2, "fav": {"id": "333", "name": "Alabama", "abbr": "ALA", "rec": "9-3", "rank": 13}, "dog": {"id": "2132", "name": "Cincinnati", "abbr": "CIN", "rec": "6-6"}},
    {"id": "401874407", "bowl": "Myrtle Beach Bowl", "kickoff": "2026-12-21T16:00Z", "spread": 3.5, "points": 1, "fav": {"id": "2026", "name": "App State", "abbr": "APP", "rec": "7-5"}, "dog": {"id": "2393", "name": "Middle Tennessee", "abbr": "MTSU", "rec": "7-5"}},
    {"id": "401874408", "bowl": "Famous Idaho Potato Bowl", "kickoff": "2026-12-21T19:30Z", "spread": 12.5, "points": 1, "fav": {"id": "326", "name": "Texas State", "abbr": "TXST", "rec": "7-5"}, "dog": {"id": "2711", "name": "Western Michigan", "abbr": "WMU", "rec": "8-4"}},
    {"id": "401874409", "bowl": "Puerto Rico Bowl", "kickoff": "2026-12-22T18:30Z", "spread": 2.5, "points": 1, "fav": {"id": "48", "name": "Delaware", "abbr": "DEL", "rec": "6-6"}, "dog": {"id": "193", "name": "Miami (OH)", "abbr": "M-OH", "rec": "8-4"}},
    {"id": "401874410", "bowl": "Cure Bowl", "kickoff": "2026-12-22T22:00Z", "spread": 7.5, "points": 1, "fav": {"id": "290", "name": "Georgia Southern", "abbr": "GASO", "rec": "9-4"}, "dog": {"id": "2649", "name": "Toledo", "abbr": "TOL", "rec": "11-2"}},
    {"id": "401874411", "bowl": "Independence Bowl", "kickoff": "2026-12-23T01:30Z", "spread": 5.5, "points": 2, "fav": {"id": "264", "name": "Washington", "abbr": "WASH", "rec": "8-4", "rank": 22}, "dog": {"id": "9", "name": "Arizona State", "abbr": "ASU", "rec": "6-6"}},
    {"id": "401874412", "bowl": "New Orleans Bowl", "kickoff": "2026-12-23T19:00Z", "spread": 2.5, "points": 1, "fav": {"id": "309", "name": "Louisiana", "abbr": "UL", "rec": "9-3"}, "dog": {"id": "55", "name": "Jacksonville State", "abbr": "JXST", "rec": "10-3"}},
    {"id": "401874413", "bowl": "Armed Forces Bowl", "kickoff": "2026-12-23T22:30Z", "spread": 7.5, "points": 1, "fav": {"id": "2005", "name": "Air Force", "abbr": "AFA", "rec": "9-3"}, "dog": {"id": "2636", "name": "UTSA", "abbr": "UTSA", "rec": "11-2"}},
    {"id": "401915245", "bowl": "Poinsettia Bowl", "kickoff": "2026-12-24T00:30Z", "spread": 2.5, "points": 1, "fav": {"id": "204", "name": "Oregon State", "abbr": "ORST", "rec": "7-5"}, "dog": {"id": "24", "name": "Stanford", "abbr": "STAN", "rec": "7-5"}},
    {"id": "401874414", "bowl": "Frisco Bowl", "kickoff": "2026-12-24T02:00Z", "spread": 2.5, "points": 1, "fav": {"id": "2335", "name": "Liberty", "abbr": "LIB", "rec": "11-2"}, "dog": {"id": "167", "name": "New Mexico", "abbr": "UNM", "rec": "11-2"}},
    {"id": "401874415", "bowl": "New Mexico Bowl", "kickoff": "2026-12-24T19:30Z", "spread": 2.5, "points": 1, "fav": {"id": "2751", "name": "Wyoming", "abbr": "WYO", "rec": "7-5"}, "dog": {"id": "2655", "name": "Tulane", "abbr": "TULN", "rec": "6-6"}},
    {"id": "401874416", "bowl": "Hawai'i Bowl", "kickoff": "2026-12-25T00:00Z", "spread": 2.5, "points": 1, "fav": {"id": "2439", "name": "UNLV", "abbr": "UNLV", "rec": "8-4"}, "dog": {"id": "21", "name": "San Diego State", "abbr": "SDSU", "rec": "6-7"}},
    {"id": "401874417", "bowl": "Pinstripe Bowl", "kickoff": "2026-12-26T17:00Z", "spread": 1.5, "points": 2, "fav": {"id": "77", "name": "Northwestern", "abbr": "NU", "rec": "7-5"}, "dog": {"id": "258", "name": "Virginia", "abbr": "UVA", "rec": "7-5"}},
    {"id": "401874418", "bowl": "Fenway Bowl", "kickoff": "2026-12-26T19:00Z", "spread": 3.5, "points": 1, "fav": {"id": "256", "name": "James Madison", "abbr": "JMU", "rec": "9-3"}, "dog": {"id": "221", "name": "Pitt", "abbr": "PITT", "rec": "6-6"}},
    {"id": "401874419", "bowl": "Mayo Bowl", "kickoff": "2026-12-26T20:30Z", "spread": 6.5, "points": 1, "fav": {"id": "153", "name": "North Carolina", "abbr": "UNC", "rec": "6-6"}, "dog": {"id": "356", "name": "Illinois", "abbr": "ILL", "rec": "6-6"}},
    {"id": "401874420", "bowl": "68 Ventures Bowl", "kickoff": "2026-12-26T22:30Z", "spread": 2.5, "points": 1, "fav": {"id": "276", "name": "Marshall", "abbr": "MRSH", "rec": "7-5"}, "dog": {"id": "2117", "name": "Central Michigan", "abbr": "CMU", "rec": "6-6"}},
    {"id": "401874422", "bowl": "Cactus Bowl", "kickoff": "2026-12-27T00:30Z", "spread": 3.5, "points": 1, "fav": {"id": "2116", "name": "UCF", "abbr": "UCF", "rec": "6-6"}, "dog": {"id": "135", "name": "Minnesota", "abbr": "MINN", "rec": "6-6"}},
    {"id": "401874423", "bowl": "Military Bowl", "kickoff": "2026-12-28T19:00Z", "spread": 3.5, "points": 1, "fav": {"id": "259", "name": "Virginia Tech", "abbr": "VT", "rec": "6-6"}, "dog": {"id": "349", "name": "Army", "abbr": "ARMY", "rec": "6-5"}},
    {"id": "401915453", "bowl": "Holiday Bowl", "kickoff": "2026-12-28T22:00Z", "spread": 4.5, "points": 2, "fav": {"id": "12", "name": "Arizona", "abbr": "ARIZ", "rec": "9-3", "rank": 16}, "dog": {"id": "150", "name": "Duke", "abbr": "DUKE", "rec": "7-5"}},
    {"id": "401874424", "bowl": "Birmingham Bowl", "kickoff": "2026-12-29T19:00Z", "spread": 12.5, "points": 1, "fav": {"id": "2579", "name": "South Carolina", "abbr": "SC", "rec": "6-6"}, "dog": {"id": "151", "name": "East Carolina", "abbr": "ECU", "rec": "7-5"}},
    {"id": "401874425", "bowl": "Pop-Tarts Bowl", "kickoff": "2026-12-29T22:30Z", "spread": 1.5, "points": 2, "fav": {"id": "228", "name": "Clemson", "abbr": "CLEM", "rec": "8-4"}, "dog": {"id": "197", "name": "Oklahoma State", "abbr": "OKST", "rec": "8-4"}},
    {"id": "401874426", "bowl": "Alamo Bowl", "kickoff": "2026-12-30T02:00Z", "spread": 3.5, "points": 3, "fav": {"id": "2483", "name": "Oregon", "abbr": "ORE", "rec": "8-4", "rank": 17}, "dog": {"id": "248", "name": "Houston", "abbr": "HOU", "rec": "9-3", "rank": 18}},
    {"id": "401874427", "bowl": "Gator Bowl", "kickoff": "2026-12-30T16:30Z", "spread": 7.5, "points": 2, "fav": {"id": "2", "name": "Auburn", "abbr": "AUB", "rec": "8-4", "rank": 23}, "dog": {"id": "97", "name": "Louisville", "abbr": "LOU", "rec": "8-4"}},
    {"id": "401874428", "bowl": "Music City Bowl", "kickoff": "2026-12-30T20:00Z", "spread": 2.5, "points": 2, "fav": {"id": "96", "name": "Kentucky", "abbr": "UK", "rec": "8-4", "rank": 24}, "dog": {"id": "213", "name": "Penn State", "abbr": "PSU", "rec": "7-5"}},
    {"id": "401874429", "bowl": "ReliaQuest Bowl", "kickoff": "2026-12-31T17:00Z", "spread": 2.5, "points": 2, "fav": {"id": "57", "name": "Florida", "abbr": "FLA", "rec": "8-4", "rank": 19}, "dog": {"id": "158", "name": "Nebraska", "abbr": "NEB", "rec": "7-5"}},
    {"id": "401874396", "bowl": "Sun Bowl", "kickoff": "2026-12-31T19:00Z", "spread": 4.5, "points": 2, "fav": {"id": "26", "name": "UCLA", "abbr": "UCLA", "rec": "10-3", "rank": 15}, "dog": {"id": "2567", "name": "SMU", "abbr": "SMU", "rec": "7-5"}},
    {"id": "401874430", "bowl": "Las Vegas Bowl", "kickoff": "2026-12-31T20:45Z", "spread": 1.5, "points": 3, "fav": {"id": "30", "name": "USC", "abbr": "USC", "rec": "9-3", "rank": 12}, "dog": {"id": "145", "name": "Ole Miss", "abbr": "MISS", "rec": "8-4", "rank": 21}},
    {"id": "401874431", "bowl": "Texas Bowl", "kickoff": "2027-01-01T00:30Z", "spread": 2.5, "points": 1, "fav": {"id": "142", "name": "Missouri", "abbr": "MIZ", "rec": "7-5"}, "dog": {"id": "239", "name": "Baylor", "abbr": "BAY", "rec": "6-6"}},
    {"id": "401874432", "bowl": "Citrus Bowl", "kickoff": "2027-01-02T17:00Z", "spread": 3.5, "points": 3, "fav": {"id": "201", "name": "Oklahoma", "abbr": "OU", "rec": "8-4", "rank": 14}, "dog": {"id": "275", "name": "Wisconsin", "abbr": "WIS", "rec": "8-4", "rank": 25}},
    {"id": "401874433", "bowl": "First Responder Bowl", "kickoff": "2027-01-02T20:30Z", "spread": 2.5, "points": 1, "fav": {"id": "235", "name": "Memphis", "abbr": "MEM", "rec": "8-4"}, "dog": {"id": "2348", "name": "Louisiana Tech", "abbr": "LT", "rec": "9-4"}},
    {"id": "401923399", "bowl": "Arizona Bowl", "kickoff": "2027-01-02T21:30Z", "spread": 9.5, "points": 1, "fav": {"id": "2449", "name": "North Dakota State", "abbr": "NDSU", "rec": "10-3"}, "dog": {"id": "195", "name": "Ohio", "abbr": "OHIO", "rec": "8-4"}},
    {"id": "401874395", "bowl": "Liberty Bowl", "kickoff": "2027-01-03T00:30Z", "spread": 6.5, "points": 1, "fav": {"id": "99", "name": "LSU", "abbr": "LSU", "rec": "7-5"}, "dog": {"id": "66", "name": "Iowa State", "abbr": "ISU", "rec": "6-6"}},
  ],

  // 12-team CFP field by seed (id = ESPN team id)
  seeds: {
    1: {"id": "61", "name": "Georgia", "abbr": "UGA", "rec": "12-1"},
    2: {"id": "254", "name": "Utah", "abbr": "UTAH", "rec": "13-0"},
    3: {"id": "87", "name": "Notre Dame", "abbr": "ND", "rec": "11-1"},
    4: {"id": "154", "name": "Wake Forest", "abbr": "WAKE", "rec": "12-1"},
    5: {"id": "251", "name": "Texas", "abbr": "TEX", "rec": "10-3"},
    6: {"id": "2633", "name": "Tennessee", "abbr": "TENN", "rec": "10-2"},
    7: {"id": "2390", "name": "Miami", "abbr": "MIA", "rec": "11-2"},
    8: {"id": "252", "name": "BYU", "abbr": "BYU", "rec": "10-2"},
    9: {"id": "84", "name": "Indiana", "abbr": "IU", "rec": "11-2"},
    10: {"id": "2641", "name": "Texas Tech", "abbr": "TTU", "rec": "11-2"},
    11: {"id": "2294", "name": "Iowa", "abbr": "IOWA", "rec": "10-2"},
    12: {"id": "68", "name": "Boise State", "abbr": "BOIS", "rec": "11-2"},
  }
};
