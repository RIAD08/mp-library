/**
 * Sessions CCP/CCINP Physique PC 2000-2026 — récolte Phase PC (Option 2, 2026-12-15).
 *
 * Modèle indépendant de `data/ccp-sessions.ts` (Maths) : mêmes conventions,
 * données et responsabilités séparées. Énoncés vérifiés par téléchargement
 * et contrôle d'en-tête interne (année, filière PC, matière, épreuve) :
 * officiels CCINP 2014-2026 (2014 : Physique 1 et 2), Doc-Solus 2000-2013.
 * Aucun corrigé public direct n'a été trouvé lors de cette récolte : chaque
 * épreuve est donc publiée avec un énoncé seul, statut « introuvable » explicite
 * (voir CCP_PHYSIQUE_PC_INVENTAIRE_2000_2026.csv). Aucune copie tierce hébergée.
 */
export type CcpPcEnonceSource = "official" | "third-party";
export interface CcpPcSessionSubject {
  id: "physique1" | "physique2" | "physique";
  label: string;
  enonce: { href: string; source: CcpPcEnonceSource; sourceName: string; pages: number };
  corrige: null;
}
export interface CcpPcSession { year: number; subjects: CcpPcSessionSubject[]; }

export const ccpPcSessions: CcpPcSession[] = [
  {
    "year": 2000,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2000/PC_PHYSIQUE_CCP_1_2000.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 8
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2000/PC_PHYSIQUE_CCP_2_2000.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 8
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2001,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2001/PC_PHYSIQUE_CCP_1_2001.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 10
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2001/PC_PHYSIQUE_CCP_2_2001.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 6
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2002,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2002/PC_PHYSIQUE_CCP_1_2002.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 11
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2002/PC_PHYSIQUE_CCP_2_2002.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 8
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2003,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2003/PC_PHYSIQUE_CCP_1_2003.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 8
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2003/PC_PHYSIQUE_CCP_2_2003.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 8
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2004,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2004/PC_PHYSIQUE_CCP_1_2004.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 11
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2004/PC_PHYSIQUE_CCP_2_2004.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 9
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2005,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2005/PC_PHYSIQUE_CCP_1_2005.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 10
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2005/PC_PHYSIQUE_CCP_2_2005.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 12
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2006,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2006/PC_PHYSIQUE_CCP_1_2006.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 12
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2006/PC_PHYSIQUE_CCP_2_2006.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 11
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2007,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2007/PC_PHYSIQUE_CCP_1_2007.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 13
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2007/PC_PHYSIQUE_CCP_2_2007.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 12
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2008,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2008/PC_PHYSIQUE_CCP_1_2008.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 10
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2008/PC_PHYSIQUE_CCP_2_2008.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 12
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2009,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2009/PC_PHYSIQUE_CCP_1_2009.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 10
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2009/PC_PHYSIQUE_CCP_2_2009.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 11
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2010,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2010/PC_PHYSIQUE_CCP_1_2010.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 10
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2010/PC_PHYSIQUE_CCP_2_2010.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 12
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2011,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2011/PC_PHYSIQUE_CCP_1_2011.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 10
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2011/PC_PHYSIQUE_CCP_2_2011.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 12
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2012,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2012/PC_PHYSIQUE_CCP_1_2012.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 12
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2012/PC_PHYSIQUE_CCP_2_2012.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 12
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2013,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2013/PC_PHYSIQUE_CCP_1_2013.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 10
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.doc-solus.fr/prepa/sci/adc/pdf/enonces.pdf/2013/PC_PHYSIQUE_CCP_2_2013.enonce.pdf",
          "source": "third-party",
          "sourceName": "Doc-Solus",
          "pages": 12
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2014,
    "subjects": [
      {
        "id": "physique1",
        "label": "Physique 1",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/PC/2014/PC-Phys1.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 10
        },
        "corrige": null
      },
      {
        "id": "physique2",
        "label": "Physique 2",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/PC/2014/PC-Phys2.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 12
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2015,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/PC/2015/PC-Phys.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2016,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/PC/2016/PC-Phys.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2017,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/PC/2017/PC-Phys.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2018,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/PC/2018/PC-Phys.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2019,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/PC/2019/Physique%2019.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2020,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_attachment/annales-pc-article/physique_PC2P.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2021,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2021/PC/PC2P.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2022,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2022/PC/PC2Physique.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2023,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/PC/2023/PC2P.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2024,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2024/PC/2024_PC2P.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2025,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2025/PC/Physique_2025.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
  {
    "year": 2026,
    "subjects": [
      {
        "id": "physique",
        "label": "Physique",
        "enonce": {
          "href": "https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2026/PC/2026_PC2P.pdf?download=true",
          "source": "official",
          "sourceName": "CCINP (officiel)",
          "pages": 16
        },
        "corrige": null
      },
    ]
  },
];

export const ccpPcArchiveHref = "https://www.concours-commun-inp.fr/fr/epreuves/annales/annales-pc.html";
