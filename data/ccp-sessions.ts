/**
 * Sessions CCP MP 2000-2024 — modele de publication Phase 2.57 (evolution de 2.41) :
 * enonces en liens officiels externes CCINP verifies (2014-2024 directs ;
 * 2000-2013 via la page annales officielle), corriges tiers en PDF directs
 * verifies chez leurs auteurs (GET/Range 206 + %PDF- + en-tete de session
 * controles le 2026-12-09 ; Maths-France 42 refs, AlloSchool 8 refs sans
 * corrige chez Maths-France), avec landingHref vers la page de l'auteur.
 * Aucune copie de PDF tiers n'est hebergee : les 100 PDF extraits sont
 * preserves dans l'archive locale privee hors depot
 * (`MP_LIBRARY_LOCAL_ARCHIVE/ccp-annales-2000-2024`), avec leurs manifestes.
*/
export type CcpDocSource = "official" | "official-archive" | "third-party";
export interface CcpSessionDocument {
  href: string;
  source: CcpDocSource;
  pages: number;
  /** Page source chez l'auteur (contexte/attribution), quand href est un PDF direct externe. */
  landingHref?: string;
  /** Nom de la source tierce de correction (Maths-France, AlloSchool). */
  sourceName?: string;
}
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
          "href": "https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2000-corrige.pdf",
          "landingHref": "https://www.alloschool.com/element/29866",
          "sourceName": "AlloSchool",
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
          "href": "https://www.alloschool.com/assets/documents/course-236/ccp-maths-2-mp-2000-corrige.pdf",
          "landingHref": "https://www.alloschool.com/element/29868",
          "sourceName": "AlloSchool",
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
          "href": "https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2001-corrige.pdf",
          "landingHref": "https://www.alloschool.com/element/29869",
          "sourceName": "AlloSchool",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2001_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2001",
          "sourceName": "Maths-France",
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
          "href": "https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2002-corrige.pdf",
          "landingHref": "https://www.alloschool.com/element/29874",
          "sourceName": "AlloSchool",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2002_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2002",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2003_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2003",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2003_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2003",
          "sourceName": "Maths-France",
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
          "href": "https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2004-corrige.pdf",
          "landingHref": "https://www.alloschool.com/element/29882",
          "sourceName": "AlloSchool",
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
          "href": "https://www.alloschool.com/assets/documents/course-236/ccp-maths-2-mp-2004-corrige.pdf",
          "landingHref": "https://www.alloschool.com/element/29884",
          "sourceName": "AlloSchool",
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
          "href": "https://www.alloschool.com/assets/documents/course-236/ccp-maths-1-mp-2005-corrige.pdf",
          "landingHref": "https://www.alloschool.com/element/29886",
          "sourceName": "AlloSchool",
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
          "href": "https://www.alloschool.com/assets/documents/course-236/ccp-maths-2-mp-2005-corrige.pdf",
          "landingHref": "https://www.alloschool.com/element/29888",
          "sourceName": "AlloSchool",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2006_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2006",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2006_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2006",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2007_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2007",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2007_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2007",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2008_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2008",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2008_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2008",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2009_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2009",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2009_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2009",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2010_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2010",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2010_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2010",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2011_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2011",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2011_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2011",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2012_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2012",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2012_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2012",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2013_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2013",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2013_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2013",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2014_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2014",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2014_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2014",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2015_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2015",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2015_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2015",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2016_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2016",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2016_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2016",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2017_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2017",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2017_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2017",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2018_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2018",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2018_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2018",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2019_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2019",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2019_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2019",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2020_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2020",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2020_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2020",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2021_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2021",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2021_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2021",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2022_MP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2022",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2022_MP_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2022",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2023_MxP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2023",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2023_MPc_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2023",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2024_uMP_M1_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2024",
          "sourceName": "Maths-France",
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
          "href": "https://maths-france.fr/wp-content/uploads/CCP_2024_MP_MjPI_M2_corrige.pdf",
          "landingHref": "https://maths-france.fr/math-spe/problemes/ccinp/ccinp-2024",
          "sourceName": "Maths-France",
          "source": "third-party",
          "pages": 15
        }
      }
    ]
  }
];
