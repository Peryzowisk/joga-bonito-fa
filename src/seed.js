    export const seedPlayers = [
      { id: 1, name: "Marcus Silva", position: "GK", number: "1", status: "Active", goals: 0, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=MS" },
      { id: 2, name: "Alexandre Pato", position: "DEF", number: "3", status: "Active", goals: 0, assists: 1, photo: "https://placehold.co/150x150/1e293b/ffffff?text=AP" },
      { id: 3, name: "Lucas Moura", position: "DEF", number: "4", status: "Active", goals: 1, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=LM" },
      { id: 4, name: "Kaká Jr.", position: "MID", number: "8", status: "Active", goals: 1, assists: 1, photo: "https://placehold.co/150x150/1e293b/ffffff?text=KJ" },
      { id: 5, name: "Ronaldinho G.", position: "MID", number: "10", status: "Active", goals: 2, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=RG" },
      { id: 6, name: "Neymar Silva", position: "FWD", number: "11", status: "Active", goals: 0, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=NS" },
      { id: 7, name: "Roberto Firmino", position: "FWD", number: "9", status: "Active", goals: 0, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=RF" },
      { id: 8, name: "Casemiro", position: "MID", number: "5", status: "Active", goals: 0, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=C5" },
      { id: 9, name: "Vinícius Jr.", position: "FWD", number: "7", status: "Active", goals: 0, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=V7" },
      { id: 10, name: "Vinícius Jr.", position: "FWD", number: "7", status: "Active", goals: 0, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=V7" },
      { id: 11, name: "Vinícius Jr.", position: "FWD", number: "7", status: "Active", goals: 0, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=V7" },
      { id: 12, name: "Vinícius Jr.", position: "FWD", number: "7", status: "Active", goals: 0, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=V7" },
      { id: 13, name: "Vinícius Jr.", position: "FWD", number: "7", status: "Active", goals: 0, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=V7" },
      { id: 14, name: "Vinícius Jr.", position: "FWD", number: "7", status: "Active", goals: 0, assists: 0, photo: "https://placehold.co/150x150/1e293b/ffffff?text=V7" }
    ];



    export const seedSchedule = [
      {
        week: 1, date: "11.03.26", note: "Regular Season",
        matches: [
          { id: "winter26-w1-s1", slot: 1, time: "5:30 PM", home: "Dangerous Noodlez", away: "The MonSTARS (VSA)", homeScore: 2, awayScore: 1, isCross: false },
          { id: "winter26-w1-s2", slot: 2, time: "6:30 PM", home: "Poskin Jets", away: "Wrexham A.F.C.", homeScore: 3, awayScore: 2, isCross: false },
          { id: "winter26-w1-s3", slot: 3, time: "7:30 PM", home: "JV Team", away: "RLCF B", homeScore: 1, awayScore: 1, isCross: false },
          { id: "winter26-w1-s4", slot: 4, time: "8:30 PM", home: "Rice Lake CF", away: "Sharknado", homeScore: 4, awayScore: 2, isCross: false },
          { id: "winter26-w1-s5", slot: 5, time: "9:30 PM", home: "Joga Bonito", away: "Left Bench FC", homeScore: 4, awayScore: 1, isCross: false }
        ],
        byes: ["Beercelona", "Guardians U18B"]
      },
      {
        week: 2, date: "11.10.26", note: "Regular Season",
        matches: [
          { id: "winter26-w2-s1", slot: 1, time: "5:30 PM", home: "Wrexham A.F.C.", away: "Guardians U18B", homeScore: 2, awayScore: 0, isCross: false },
          { id: "winter26-w2-s2", slot: 2, time: "6:30 PM", home: "Beercelona", away: "Sharknado", homeScore: 3, awayScore: 1, isCross: false },
          { id: "winter26-w2-s3", slot: 3, time: "7:30 PM", home: "Joga Bonito", away: "The MonSTARS (VSA)", homeScore: 3, awayScore: 0, isCross: false },
          { id: "winter26-w2-s4", slot: 4, time: "8:30 PM", home: "Left Bench FC", away: "JV Team", homeScore: 1, awayScore: 2, isCross: false },
          { id: "winter26-w2-s5", slot: 5, time: "9:30 PM", home: "Rice Lake CF", away: "Poskin Jets", homeScore: 2, awayScore: 2, isCross: false }
        ],
        byes: ["Dangerous Noodlez", "RLCF B"]
      },
      {
        week: 3, date: "11.17.26", note: "Regular Season",
        matches: [
          { id: "winter26-w3-s1", slot: 1, time: "5:30 PM", home: "The MonSTARS (VSA)", away: "Left Bench FC", homeScore: 1, awayScore: 1, isCross: false },
          { id: "winter26-w3-s2", slot: 2, time: "6:30 PM", home: "Poskin Jets", away: "Guardians U18B", homeScore: 3, awayScore: 1, isCross: false },
          { id: "winter26-w3-s3", slot: 3, time: "7:30 PM", home: "Beercelona", away: "Rice Lake CF", homeScore: 4, awayScore: 2, isCross: false },
          { id: "winter26-w3-s4", slot: 4, time: "8:30 PM", home: "Dangerous Noodlez", away: "RLCF B", homeScore: 2, awayScore: 0, isCross: false },
          { id: "winter26-w3-s5", slot: 5, time: "9:30 PM", home: "JV Team", away: "Joga Bonito", homeScore: 1, awayScore: 3, isCross: false }
        ],
        byes: ["Wrexham A.F.C.", "Sharknado"]
      },
      {
        week: 4, date: "11.24.26", note: "Regular Season",
        matches: [
          { id: "winter26-w4-s1", slot: 1, time: "5:30 PM", home: "Sharknado", away: "Wrexham A.F.C.", homeScore: 1, awayScore: 3, isCross: false },
          { id: "winter26-w4-s2", slot: 2, time: "6:30 PM", home: "Guardians U18B", away: "Rice Lake CF", homeScore: 0, awayScore: 2, isCross: false },
          { id: "winter26-w4-s3", slot: 3, time: "7:30 PM", home: "RLCF B", away: "The MonSTARS (VSA)", homeScore: 2, awayScore: 2, isCross: false },
          { id: "winter26-w4-s4", slot: 4, time: "8:30 PM", home: "Beercelona", away: "Poskin Jets", homeScore: 3, awayScore: 1, isCross: false },
          { id: "winter26-w4-s5", slot: 5, time: "9:30 PM", home: "Dangerous Noodlez", away: "JV Team", homeScore: 2, awayScore: 1, isCross: false }
        ],
        byes: ["Joga Bonito", "Left Bench FC"]
      },
      {
        week: 5, date: "12.01.26", note: "Regular Season",
        matches: [
          { id: "winter26-w5-s1", slot: 1, time: "5:30 PM", home: "Dangerous Noodlez", away: "Left Bench FC", homeScore: 3, awayScore: 0, isCross: false },
          { id: "winter26-w5-s2", slot: 2, time: "6:30 PM", home: "Guardians U18B", away: "Sharknado", homeScore: 1, awayScore: 2, isCross: false },
          { id: "winter26-w5-s3", slot: 3, time: "7:30 PM", home: "The MonSTARS (VSA)", away: "JV Team", homeScore: 0, awayScore: 2, isCross: false },
          { id: "winter26-w5-s4", slot: 4, time: "8:30 PM", home: "RLCF B", away: "Joga Bonito", homeScore: 1, awayScore: 4, isCross: false },
          { id: "winter26-w5-s5", slot: 5, time: "9:30 PM", home: "Beercelona", away: "Wrexham A.F.C.", homeScore: 2, awayScore: 2, isCross: false }
        ],
        byes: ["Rice Lake CF", "Poskin Jets"]
      },
      {
        week: 6, date: "12.08.26", note: "Regular Season",
        matches: [
          { id: "winter26-w6-s1", slot: 1, time: "5:30 PM", home: "Beercelona", away: "Guardians U18B", homeScore: 4, awayScore: 1, isCross: false },
          { id: "winter26-w6-s2", slot: 2, time: "6:30 PM", home: "Sharknado", away: "Poskin Jets", homeScore: 2, awayScore: 3, isCross: false },
          { id: "winter26-w6-s3", slot: 3, time: "7:30 PM", home: "Dangerous Noodlez", away: "Joga Bonito", homeScore: 2, awayScore: 2, isCross: false },
          { id: "winter26-w6-s4", slot: 4, time: "8:30 PM", home: "Left Bench FC", away: "RLCF B", homeScore: 1, awayScore: 1, isCross: false },
          { id: "winter26-w6-s5", slot: 5, time: "9:30 PM", home: "Wrexham A.F.C.", away: "Rice Lake CF", homeScore: 3, awayScore: 1, isCross: false }
        ],
        byes: ["JV Team", "The MonSTARS (VSA)"]
      },
            {
        week: 7, date: "12.15.26", note: "Regular Season • Holiday break after this week: no games Dec 22 or Dec 29",
        matches: [
          { id: "winter26-w7-s1", slot: 1, time: "5:30 PM", home: "Sharknado", away: "Dangerous Noodlez", isCross: false },
          { id: "winter26-w7-s2", slot: 2, time: "6:30 PM", home: "Beercelona", away: "The MonSTARS (VSA)", isCross: false },
          { id: "winter26-w7-s3", slot: 3, time: "7:30 PM", home: "Poskin Jets", away: "JV Team", isCross: false },
          { id: "winter26-w7-s4", slot: 4, time: "8:30 PM", home: "Guardians U18B", away: "RLCF B", isCross: false },
          { id: "winter26-w7-s5", slot: 5, time: "9:30 PM", home: "Rice Lake CF", away: "Joga Bonito", isCross: false }
        ],
        byes: ["Wrexham A.F.C.", "Left Bench FC"]
      },
      {
        week: 8, date: "01.05.27", note: "Second Half Start",
        matches: [
          { id: "winter26-w8-s1", slot: 1, time: "5:30 PM", home: "Sharknado", away: "RLCF B", isCross: false },
          { id: "winter26-w8-s2", slot: 2, time: "6:30 PM", home: "Rice Lake CF", away: "Dangerous Noodlez", isCross: false },
          { id: "winter26-w8-s3", slot: 3, time: "7:30 PM", home: "Guardians U18B", away: "Left Bench FC", isCross: false },
          { id: "winter26-w8-s4", slot: 4, time: "8:30 PM", home: "Wrexham A.F.C.", away: "JV Team", isCross: false },
          { id: "winter26-w8-s5", slot: 5, time: "9:30 PM", home: "Poskin Jets", away: "Joga Bonito", isCross: false }
        ],
        byes: ["Beercelona", "The MonSTARS (VSA)"]
      },
      {
        week: 9, date: "01.12.27", note: "Regular Season",
        matches: [
          { id: "winter26-w9-s1", slot: 1, time: "5:30 PM", home: "Guardians U18B", away: "The MonSTARS (VSA)", isCross: false },
          { id: "winter26-w9-s2", slot: 2, time: "6:30 PM", home: "Beercelona", away: "Wrexham A.F.C.", isCross: false },
          { id: "winter26-w9-s3", slot: 3, time: "7:30 PM", home: "Poskin Jets", away: "Left Bench FC", isCross: false },
          { id: "winter26-w9-s4", slot: 4, time: "8:30 PM", home: "JV Team", away: "Joga Bonito", isCross: false },
          { id: "winter26-w9-s5", slot: 5, time: "9:30 PM", home: "Rice Lake CF", away: "RLCF B", isCross: false }
        ],
        byes: ["Sharknado", "Dangerous Noodlez"]
      },
      {
        week: 10, date: "01.19.27", note: "Regular Season",
        matches: [
          { id: "winter26-w10-s1", slot: 1, time: "5:30 PM", home: "Sharknado", away: "The MonSTARS (VSA)", isCross: false },
          { id: "winter26-w10-s2", slot: 2, time: "6:30 PM", home: "Rice Lake CF", away: "Poskin Jets", isCross: false },
          { id: "winter26-w10-s3", slot: 3, time: "7:30 PM", home: "Guardians U18B", away: "RLCF B", isCross: false },
          { id: "winter26-w10-s4", slot: 4, time: "8:30 PM", home: "Wrexham A.F.C.", away: "Dangerous Noodlez", isCross: false },
          { id: "winter26-w10-s5", slot: 5, time: "9:30 PM", home: "Beercelona", away: "Left Bench FC", isCross: false }
        ],
        byes: ["JV Team", "Joga Bonito"]
      },
      {
        week: 11, date: "01.26.27", note: "Regular Season",
        matches: [
          { id: "winter26-w11-s1", slot: 1, time: "5:30 PM", home: "Beercelona", away: "Dangerous Noodlez", isCross: false },
          { id: "winter26-w11-s2", slot: 2, time: "6:30 PM", home: "Left Bench FC", away: "The MonSTARS (VSA)", isCross: false },
          { id: "winter26-w11-s3", slot: 3, time: "7:30 PM", home: "Guardians U18B", away: "Joga Bonito", isCross: false },
          { id: "winter26-w11-s4", slot: 4, time: "8:30 PM", home: "Wrexham A.F.C.", away: "RLCF B", isCross: false },
          { id: "winter26-w11-s5", slot: 5, time: "9:30 PM", home: "Sharknado", away: "JV Team", isCross: false }
        ],
        byes: ["Rice Lake CF", "Poskin Jets"]
      },
      {
        week: 12, date: "02.02.27", note: "Regular Season Finale",
        matches: [
          { id: "winter26-w12-s1", slot: 1, time: "5:30 PM", home: "Beercelona", away: "Joga Bonito", isCross: false },
          { id: "winter26-w12-s2", slot: 2, time: "6:30 PM", home: "Wrexham A.F.C.", away: "Left Bench FC", isCross: false },
          { id: "winter26-w12-s3", slot: 3, time: "7:30 PM", home: "Rice Lake CF", away: "JV Team", isCross: false },
          { id: "winter26-w12-s4", slot: 4, time: "8:30 PM", home: "Poskin Jets", away: "The MonSTARS (VSA)", isCross: false },
          { id: "winter26-w12-s5", slot: 5, time: "9:30 PM", home: "Sharknado", away: "Dangerous Noodlez", isCross: false }
        ],
        byes: ["Guardians U18B", "RLCF B"]
      },
      {
        week: 13, date: "02.09.27", note: "Weather Buffer (4 games per night)",
        matches: [
          { id: "winter26-w13-s1", slot: 1, time: "5:30 PM", home: "Guardians U18B", away: "JV Team", homeScore: 2, awayScore: 1, isCross: false },
          { id: "winter26-w13-s2", slot: 2, time: "6:30 PM", home: "Sharknado", away: "Left Bench FC", homeScore: 3, awayScore: 1, isCross: false },
          { id: "winter26-w13-s3", slot: 3, time: "7:30 PM", home: "Poskin Jets", away: "RLCF B", homeScore: 4, awayScore: 1, isCross: false },
          { id: "winter26-w13-s4", slot: 4, time: "8:30 PM", home: "Rice Lake CF", away: "The MonSTARS (VSA)", homeScore: 3, awayScore: 0, isCross: false }
        ],
        byes: ["Beercelona", "Wrexham A.F.C.", "Dangerous Noodlez", "Joga Bonito"]
      },
      {
        week: 14, date: "02.16.27", note: "Weather Buffer • Cross-Division Matchup (*)",
        matches: [
          { id: "winter26-w14-s1", slot: 1, time: "5:30 PM", home: "Guardians U18B", away: "Dangerous Noodlez", homeScore: 1, awayScore: 3, isCross: false },
          { id: "winter26-w14-s2", slot: 2, time: "6:30 PM", home: "Beercelona", away: "RLCF B", homeScore: 5, awayScore: 0, isCross: false },
          { id: "winter26-w14-s3", slot: 3, time: "7:30 PM", home: "Wrexham A.F.C.", away: "The MonSTARS (VSA)", homeScore: 2, awayScore: 1, isCross: false },
          { id: "winter26-w14-s4", slot: 4, time: "8:30 PM", home: "Sharknado", away: "Joga Bonito", homeScore: 1, awayScore: 3, isCross: false }
        ],
        byes: ["Rice Lake CF", "Poskin Jets", "JV Team", "Left Bench FC"]
      },
      {
        week: 15, date: "02.23.27", note: "Weather Buffer • Cross-Division Matchup (*)",
        matches: [
          { id: "winter26-w15-s1", slot: 1, time: "5:30 PM", home: "Rice Lake CF", away: "Left Bench FC", homeScore: 4, awayScore: 1, isCross: false },
          { id: "winter26-w15-s2", slot: 2, time: "6:30 PM", home: "Beercelona", away: "JV Team", homeScore: 3, awayScore: 1, isCross: false },
          { id: "winter26-w15-s3", slot: 3, time: "7:30 PM", home: "Wrexham A.F.C.", away: "Joga Bonito", homeScore: 2, awayScore: 2, isCross: false },
          { id: "winter26-w15-s4", slot: 4, time: "8:30 PM", home: "Poskin Jets", away: "Dangerous Noodlez", homeScore: 1, awayScore: 2, isCross: false }
        ],
        byes: ["Guardians U18B", "Sharknado", "RLCF B", "The MonSTARS (VSA)"]
      }
    ];

