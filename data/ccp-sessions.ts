/**
 * Sessions CCP MP 2000-2024 — modele de publication Phase 2.41 (identique a 2025-2026) :
 * enonces en liens officiels externes CCINP verifies (2014-2024 directs ;
 * 2000-2013 via la page annales officielle), corriges tiers en liens externes
 * chez l'auteur (Maths-France, pages verifiees HTTP 200). Aucune copie de PDF
 * tiers n'est hebergee : les 100 PDF extraits sont preserves dans l'archive
 * locale privee hors depot (`MP_LIBRARY_LOCAL_ARCHIVE/ccp-annales-2000-2024`),
 * avec leurs manifestes SHA-256.
 */
export type CcpDocSource = "official" | "official-archive" | "third-party";
export interface CcpSessionDocument { href: string; source: CcpDocSource; pages: number; }
export interface CcpSessionSubject { id: "maths1" | "maths2"; label: string; enonce: CcpSessionDocument; corrige: CcpSessionDocument; }
export interface CcpSession { year: number; subjects: CcpSessionSubject[]; }

export const ccpCorrigeNotice =
  "Corrigés secondaires non officiels — à utiliser comme support de travail et de vérification.";

export const ccpSessions: CcpSession[] = [
  {
    "year": 2000,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2000",
          "source": "third-party",
          "pages": 4
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 7
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2000",
          "source": "third-party",
          "pages": 5
        }
      }
    ]
  },
  {
    "year": 2001,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 5
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2001",
          "source": "third-party",
          "pages": 3
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 6
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2001",
          "source": "third-party",
          "pages": 7
        }
      }
    ]
  },
  {
    "year": 2002,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 5
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2002",
          "source": "third-party",
          "pages": 5
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 5
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2002",
          "source": "third-party",
          "pages": 7
        }
      }
    ]
  },
  {
    "year": 2003,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 5
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2003",
          "source": "third-party",
          "pages": 8
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 6
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2003",
          "source": "third-party",
          "pages": 9
        }
      }
    ]
  },
  {
    "year": 2004,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 5
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2004",
          "source": "third-party",
          "pages": 7
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 6
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2004",
          "source": "third-party",
          "pages": 8
        }
      }
    ]
  },
  {
    "year": 2005,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 5
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2005",
          "source": "third-party",
          "pages": 3
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 5
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2005",
          "source": "third-party",
          "pages": 5
        }
      }
    ]
  },
  {
    "year": 2006,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 5
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2006",
          "source": "third-party",
          "pages": 10
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 6
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2006",
          "source": "third-party",
          "pages": 6
        }
      }
    ]
  },
  {
    "year": 2007,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 6
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2007",
          "source": "third-party",
          "pages": 9
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 6
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2007",
          "source": "third-party",
          "pages": 8
        }
      }
    ]
  },
  {
    "year": 2008,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 5
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2008",
          "source": "third-party",
          "pages": 9
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2008",
          "source": "third-party",
          "pages": 6
        }
      }
    ]
  },
  {
    "year": 2009,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2009",
          "source": "third-party",
          "pages": 6
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2009",
          "source": "third-party",
          "pages": 6
        }
      }
    ]
  },
  {
    "year": 2010,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2010",
          "source": "third-party",
          "pages": 7
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2010",
          "source": "third-party",
          "pages": 5
        }
      }
    ]
  },
  {
    "year": 2011,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2011",
          "source": "third-party",
          "pages": 7
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2011",
          "source": "third-party",
          "pages": 6
        }
      }
    ]
  },
  {
    "year": 2012,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2012",
          "source": "third-party",
          "pages": 6
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2012",
          "source": "third-party",
          "pages": 7
        }
      }
    ]
  },
  {
    "year": 2013,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2013",
          "source": "third-party",
          "pages": 8
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-mp.html",
          "source": "official-archive",
          "pages": 5
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2013",
          "source": "third-party",
          "pages": 5
        }
      }
    ]
  },
  {
    "year": 2014,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2014/MP-Math1%20(1).pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2014",
          "source": "third-party",
          "pages": 7
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2014/MP-Math2.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2014",
          "source": "third-party",
          "pages": 7
        }
      }
    ]
  },
  {
    "year": 2015,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2015/MP-Math1.pdf?download=true",
          "source": "official",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2015",
          "source": "third-party",
          "pages": 8
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2015/MP-Math2.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2015",
          "source": "third-party",
          "pages": 6
        }
      }
    ]
  },
  {
    "year": 2016,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2016/MP-Math1%20(1).pdf?download=true",
          "source": "official",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2016",
          "source": "third-party",
          "pages": 8
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2016/MP-Math2.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2016",
          "source": "third-party",
          "pages": 7
        }
      }
    ]
  },
  {
    "year": 2017,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2017/MP-Math1.pdf?download=true",
          "source": "official",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2017",
          "source": "third-party",
          "pages": 7
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2017/MP-Math2.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2017",
          "source": "third-party",
          "pages": 6
        }
      }
    ]
  },
  {
    "year": 2018,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2018/MP-Math1.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2018",
          "source": "third-party",
          "pages": 7
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2018/MP-Math2.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2018",
          "source": "third-party",
          "pages": 8
        }
      }
    ]
  },
  {
    "year": 2019,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2019/Maths1-19.pdf?download=true",
          "source": "official",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2019",
          "source": "third-party",
          "pages": 8
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2019/Maths2-19.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2019",
          "source": "third-party",
          "pages": 6
        }
      }
    ]
  },
  {
    "year": 2020,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_attachment/annales-mp-article/MP1M1_mathematiques_1.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2020",
          "source": "third-party",
          "pages": 10
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_attachment/annales-mp-article/MP3M2_mathematiques_2.pdf?download=true",
          "source": "official",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2020",
          "source": "third-party",
          "pages": 7
        }
      }
    ]
  },
  {
    "year": 2021,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2021/MP/MP1M1.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2021",
          "source": "third-party",
          "pages": 7
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2021/MP/MP3M2.pdf?download=true",
          "source": "official",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2021",
          "source": "third-party",
          "pages": 6
        }
      }
    ]
  },
  {
    "year": 2022,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2022/MP/MP1Maths1.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2022",
          "source": "third-party",
          "pages": 7
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2022/MP/MP3Maths%202.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2022",
          "source": "third-party",
          "pages": 6
        }
      }
    ]
  },
  {
    "year": 2023,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2023/MP1M1.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2023",
          "source": "third-party",
          "pages": 15
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/MP/2023/MP3M2.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2023",
          "source": "third-party",
          "pages": 15
        }
      }
    ]
  },
  {
    "year": 2024,
    "subjects": [
      {
        "id": "maths1",
        "label": "Mathématiques 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2024/MP/2024_MP1M1.pdf?download=true",
          "source": "official",
          "pages": 4
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2024",
          "source": "third-party",
          "pages": 17
        }
      },
      {
        "id": "maths2",
        "label": "Mathématiques 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2024/MP/2024_MP3M2.pdf?download=true",
          "source": "official",
          "pages": 8
        },
        "corrige": {
          "href": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2024",
          "source": "third-party",
          "pages": 15
        }
      }
    ]
  }
];
