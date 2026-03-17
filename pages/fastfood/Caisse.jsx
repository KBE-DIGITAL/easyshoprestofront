import BreadCrumb from '@/components/BreadCrumb';
import CardTitle from '@/components/CardTitle';
import { AuthContext } from '@/context/authContext';
import axios from 'axios';
import React, { useContext, useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { StaticIP } from '@/config/staticip';
import LayoutFastfood2 from '@/components/LayoutFastfood2';

import { Modal, Button, Table } from "react-bootstrap";
const Caisse = () => {

  const { currentUser } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);

  // caisse ouverte
  const [caisseOuverte, setCaisseOuverte] = useState(null);

  // historique
  const [caisses, setCaisses] = useState([]);

  // formulaire
  const [soldeInitial, setSoldeInitial] = useState('');
  const [soldeFermeture, setSoldeFermeture] = useState('');
const [showCaisseModal, setShowCaisseModal] = useState(false);
const [caisseActive, setCaisseActive] = useState(null);
const [montantPhysique, setMontantPhysique] = useState('');
const [rapport, setRapport] = useState('');
const [depenses, setDepenses] = useState([]);
const [recettes, setRecettes] = useState([]);

  /* ============================
     RÉCUPÉRER CAISSE ACTIVE
  ============================ */
  const fetchCaisseOuverte = async () => {
    if (!currentUser) return;
    try {
      const res = await axios.get(
        `${StaticIP}api/caisse/active/${currentUser.id}`
      );
      if (res.data.Status) {
        setCaisseOuverte(res.data.Result);
      } else {
        setCaisseOuverte(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ============================
     HISTORIQUE DES CAISSES
  ============================ */
  const fetchCaisses = async () => {
    if (!currentUser) return;
    try {
      const res = await axios.get(
        `${StaticIP}api/caisse/liste/${currentUser.id}`
      );
      if (res.data.Status) {
        setCaisses(res.data.Result);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCaisseOuverte();
    fetchCaisses();
  }, [currentUser]);


const fetchDepensesByCaisse = async (caisseId) => {
  try {
    const res = await axios.get(
      `${StaticIP}api/depense/par-caisse/${caisseId}`
    );

    if (res.data.Status) {
      setDepenses(res.data.Result);
    }
  } catch (err) {
    console.error(err);
  }
};
const fetchRecettesByCaisse = async (caisseId) => {
  try {
    const res = await axios.get(
      `${StaticIP}api/recette/par-caisse/${caisseId}`
    );

    if (res.data.Status) {
      setRecettes(res.data.Result);
    }
  } catch (err) {
    console.error(err);
  }
};
const [statsComplementaires, setStatsComplementaires] = useState({
  totalEnCours: 0,
  totalOffert: 0,
  nombreOffert: 0,
  totalEspece: 0,
  moyensPaiement: [],
  totalHorsPeriode: 0,
  nombreHorsPeriode: 0,
});
const fetchStatsComplementaires = async (caisseId) => {
  try {
    const res = await axios.get(
      `${StaticIP}api/caisse/statsComplementairesCaisse/${caisseId}`
    );

    if (res.data.Status) {
      setStatsComplementaires(res.data.Result);
    }
  } catch (err) {
    console.error(err);
  }
};

  /* ============================
     OUVRIR CAISSE
  ============================ */
  
  const handleOpenCaisse = async (e) => {
    e.preventDefault();

    if (!soldeInitial) {
      toast.error('Veuillez saisir le solde initial');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${StaticIP}api/caisse/ouvrir`, {
        userid: currentUser.id,
        emplacementid: currentUser.emplacement_id,
        solde_initial: soldeInitial,
      });

      if (res.data.Status) {
        toast.success('Caisse ouverte avec succès');
        setSoldeInitial('');
        fetchCaisseOuverte();
        fetchCaisses();
      } else {
        toast.error(res.data.Error || 'Erreur ouverture caisse');
      }
    } catch (err) {
      console.error(err);
      toast.error('Erreur serveur');
    } finally {
      setLoading(false);
    }
  };

  /* ============================
     FERMER CAISSE
  ============================ */
  const handleCloseCaisse = async () => {
    if (!soldeFermeture) {
      toast.error('Veuillez saisir le solde de fermeture');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${StaticIP}api/caisse/fermer/${caisseOuverte.id}`,
        {
          solde_fermeture: soldeFermeture,
        }
      );

      if (res.data.Status) {
        toast.success('Caisse clôturée avec succès');
        setSoldeFermeture('');
        setCaisseOuverte(null);
        fetchCaisses();
      } else {
        toast.error(res.data.Error || 'Erreur fermeture caisse');
      }
    } catch (err) {
      console.error(err);
      toast.error('Erreur serveur');
    } finally {
      setLoading(false);
    }
  };

  const handleshowCaisse = (caisseId) => {
  const caisse = caisses.find(c => c.id === caisseId);
  setCaisseActive(caisse);
  setMontantPhysique('');
  setRapport('');
  setShowCaisseModal(true);
  fetchStatsComplementaires(caisseId);
  fetchDepensesByCaisse(caisseId); // 👈 IMPORTANT
  fetchRecettesByCaisse(caisseId); // 👈 IMPORTANT
};
 
const soldeTheorique = caisseActive
  ? Number(caisseActive.solde_initial || 0)
    + Number(caisseActive.total_vente || 0)
    + Number(caisseActive.total_recette || 0)
    - Number(caisseActive.total_sortie || 0)
  : 0;

const ecart = montantPhysique !== ''
  ? Number(montantPhysique) - soldeTheorique
  : 0;
const totalDepenses = depenses.reduce(
  (sum, d) => sum + Number(d.montant || 0),
  0
);

const totalRecettes = recettes.reduce(
  (sum, d) => sum + Number(d.montant || 0),
  0
);

const handleFermerCaisse = async () => {
  if (!caisseActive) return;

  if (montantPhysique === '') {
    toast.error("Veuillez saisir le montant physique en caisse");
    return;
  }

  try {
   const payload = {
  solde_physique: Number(montantPhysique),
  solde_fermeture: Number(montantPhysique),
  commentaire: rapport,
};


    const res = await axios.post(
      `${StaticIP}api/caisse/fermer/${caisseActive.id}`,
      payload
    );

    if (res.data.Status) {
      toast.success("Caisse clôturée avec succès");

      console.log("📄 Rapport caisse :", res.data.Rapport);

      setShowCaisseModal(false);
      setCaisseActive(null);
      setMontantPhysique('');
      setRapport('');

      // 🔄 recharger les données
      fetchCaisses();
      fetchCaisseOuverte?.(); // si tu as cette fonction
    } else {
      toast.error(res.data.message || "Erreur lors de la fermeture");
    }

  } catch (err) {
    console.error("Erreur fermeture caisse :", err);
    toast.error("Erreur serveur lors de la fermeture de la caisse");
  }
};

const imprimerXCaisseDepuisModal = () => {
  if (!caisseActive) return;

  const soldeInitial = Number(caisseActive.solde_initial || 0);
  const totalVente = Number(caisseActive.total_vente || 0);
  const totalRecette = Number(caisseActive.total_recette || 0);
  const totalSortie = Number(caisseActive.total_sortie || 0);
  const soldePhysique = Number(caisseActive.solde_physique || 0);

  const soldeTheorique = soldeInitial + totalVente + totalRecette - totalSortie;
  const ecart = soldePhysique - soldeTheorique;

  const {
    totalEnCours,
    totalOffert,
    nombreOffert,
    totalEspece,
    moyensPaiement,
    totalHorsPeriode,
    nombreHorsPeriode,
  } = statsComplementaires;


  const win = window.open('', '_blank', 'width=330,height=900');

  const contenu = `
    <html>
      <head>
        <style>
          body { font-family: monospace; font-size: 12px; padding: 10px; width: 300px; }
          .center { text-align: center; }
          .bold { font-weight: bold; }
          .hr { border-bottom: 1px dashed black; margin: 10px 0; }
          .flex { display: flex; justify-content: space-between; }
          .section { margin-top: 8px; }
        </style>
      </head>
      <body>

        <div class="center bold">RAPPORT X-CAISSE</div>
        <div class="center">Imprimé le ${new Date().toLocaleString()}</div>

        <div class="hr"></div>

        <div><strong>Caissier :</strong> ${currentUser?.nom || 'N/A'}</div>
        <div><strong>Date ouverture :</strong> ${new Date(caisseActive.date_ouverture).toLocaleString()} à ${caisseActive.heure_ouverture}</div>
        <div><strong>Date ouverture :</strong> ${new Date(caisseActive.date_fermeture).toLocaleString()} à ${caisseActive.heure_fermeture}</div>
        <div><strong>Statut :</strong> ${caisseActive.statut}</div>

        <div class="hr"></div>

        <div class="section bold">INFORMATIONS CAISSE</div>

        <div class="flex"><span>Fond de caisse:</span><span>${soldeInitial.toLocaleString()} F</span></div>
        <div class="flex"><span>Total CA:</span><span>${totalVente.toLocaleString()} F</span></div>
        <div class="flex"><span>Paiement créances:</span><span>${totalHorsPeriode.toLocaleString()} F (${nombreHorsPeriode})</span></div>
        <div class="flex"><span>Total dépenses:</span><span>${totalSortie.toLocaleString()} F</span></div>
        <div class="flex"><span>Autres recettes:</span><span>${totalRecette.toLocaleString()} F</span></div>

        <div class="hr"></div>

        <div class="flex bold"><span>Solde théorique caisse:</span><span>${soldeTheorique.toLocaleString()} F</span></div>
        <div class="flex"><span>Solde physique caisse:</span><span>${soldePhysique.toLocaleString()} F</span></div>

        <div class="flex bold">
          <span>Écart:</span>
          <span>${ecart > 0 ? '+' : ''}${ecart.toLocaleString()} F</span>
        </div>

        <div class="hr"></div>

        <div><strong>Commentaire :</strong></div>
        <div>${caisseActive.commentaire || 'Aucun commentaire'}</div>

        <div class="hr"></div>

          <div class="section bold">STATISTIQUES VENTES</div>

          <div class="flex">
            <span>Total En cours:</span>
            <span>${totalEnCours.toLocaleString()} F</span>
          </div>

          <div class="flex">
            <span>Total Offert:</span>
            <span>${totalOffert.toLocaleString()} F</span>
          </div>

          <div class="flex">
            <span>Nombre Offert:</span>
            <span>${nombreOffert}</span>
          </div>

          <div class="section bold">CA Par Moyen de paiement</div>
          ${moyensPaiement.map(mp => `
            <div class="flex">
              <span>${mp.libelle} :</span>
              <span>${mp.total.toLocaleString()} F</span>
            </div>
          `).join('')}

        <br/><br/>
        <div class="center">Signature Caissier</div>

      </body>
    </html>
  `;

  win.document.write(contenu);
  win.document.close();
  win.onload = () => {
    win.print();
    win.close();
  };
};


  return (
    <LayoutFastfood2>
      <BreadCrumb titre="Gestion de caisse" />

      <div className="row g-3 mb-3">

        {/* ===== CAISSE DU JOUR ===== */}
        <div className="col-xl-4 col-lg-4">
          <div className="sticky-lg-top">
            <div className="card mb-3">
              <CardTitle title="Caisse du jour" />
              <div className="card-body">

                {caisseOuverte ? (
                  <>
                    <p><strong>Ouverture :</strong> {caisseOuverte.date_ouverture} à {caisseOuverte.heure_ouverture}</p>
                    <p><strong>Solde initial :</strong> {parseInt(caisseOuverte.solde_initial).toLocaleString()} F</p>
                    <p><strong>Total ventes :</strong> {caisseOuverte.total_vente} F</p>

                    {/* <div className="mb-3">
                      <label className="form-label">Solde de fermeture</label>
                      <input
                        type="number"
                        className="form-control"
                        value={soldeFermeture}
                        onChange={(e) => setSoldeFermeture(e.target.value)}
                      />
                    </div> */}

                    {/* <button
                      className="btn btn-danger btn-sm w-100"
                      disabled={loading}
                      onClick={handleCloseCaisse}
                    >
                      <i className="icofont-lock"></i> Clôturer la caisse
                    </button> */}
                  </>
                ) : (
                  <form onSubmit={handleOpenCaisse}>
                    <div className="mb-3">
                      <label className="form-label">Solde initial</label>
                      <input
                        type="number"
                        className="form-control"
                        value={soldeInitial}
                        onChange={(e) => setSoldeInitial(e.target.value)}
                        required
                      />
                    </div>

                    <button
                      className="btn btn-success btn-sm w-100"
                      disabled={loading}
                    >
                      <i className="icofont-unlock"></i> Ouvrir la caisse
                    </button>
                  </form>
                )}

              </div>
            </div>
          </div>
        </div>

        {/* ===== HISTORIQUE ===== */}
        <div className="col-xl-8 col-lg-8">
          <div className="card">
            <CardTitle title="Historique des caisses" />
            <div className="card-body">

              <table className="table table-hover align-middle">
               <thead>
  <tr>
    <th>#</th>
    <th>Date</th>
    <th>Solde initial</th>
    <th>Total ventes</th>
    <th>Total sortie</th> {/* ✅ AJOUTÉ */}
    <th>Solde fermeture</th>
    <th>Solde physique</th>
    <th>Écart</th>
    <th>Statut</th>
    <th>Action</th>
  </tr>
</thead>


              <tbody>
  {caisses.length === 0 ? (
    <tr>
      <td colSpan="9" className="text-center">
        Aucune caisse trouvée
      </td>
    </tr>
  ) : (
    caisses.map((caisse, index) => {
      const soldeTheorique =
        Number(caisse.solde_initial || 0) +
        Number(caisse.total_recette || 0) +
        Number(caisse.total_vente || 0) -
        Number(caisse.total_sortie || 0);

      const ecart =
        caisse.solde_physique != null
          ?   Number(caisse.solde_physique) - soldeTheorique
          : null;

      return (
        <tr key={caisse.id}>
          <td>{index + 1}</td>
          <td>{caisse.date_ouverture}</td>

          <td>{caisse.solde_initial} F</td>

        <td>
  {
    caisse.statut === 'ouverte'
      ? 0
      : `${caisse.total_vente} F`
  }
</td>

{/* ✅ TOTAL SORTIE */}
<td className="text-danger fw-bold">
  {    caisse.statut === 'ouverte'
      ? 0
      : - Number(caisse.total_sortie || 0)  + " F"
  }
  
</td>

           <td>

             {
                caisse.statut === 'ouverte'
                  ? 0
                  : 
                  
                ( <>
                {caisse.solde_fermeture != null
              ? `${caisse.solde_fermeture} F`
              : '-'}
                </> )

              }
           
          </td>

          <td>
            {caisse.solde_physique != null
              ? `${caisse.solde_physique} F`
              : '-'}
          </td>

          <td>
            {ecart == null ? (
              '-'
            ) : (
              <span
                className={`fw-bold ${
                  ecart === 0 ? 'text-success' : 'text-danger'
                }`}
              >
                {ecart > 0 ? '+' : ''}
                {ecart} F
              </span>
            )}
          </td>

         

          <td>
            <span
              className={`badge ${
                caisse.statut === 'ouverte'
                  ? 'bg-success'
                  : 'bg-secondary'
              }`}
            >
              {caisse.statut}
            </span>
          </td>

          <td>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              title="Détails caisse"
              onClick={() => handleshowCaisse(caisse.id)}
            >
              <i className="icofont-cart-alt"></i>
            </button>
          </td>
        </tr>
      );
    })
  )}
</tbody>

              </table>
{ecart !== 0 && (
  <i className="icofont-warning text-danger ms-1"></i>
)}

            </div>
          </div>
        </div>

      </div>
<Modal show={showCaisseModal} onHide={() => setShowCaisseModal(false)} centered size="lg" scrollable>
  <Modal.Header closeButton>
    <Modal.Title>
      <i className="icofont-cart-alt me-2"></i>
      Détails de la caisse
    </Modal.Title>
  </Modal.Header>

  <Modal.Body>
    {caisseActive && (
      <>
        {/* Infos caisse */}
        <div className="row mb-3">
          <div className="col-md-6">
            <strong>Date ouverture :</strong><br />
            {caisseActive.date_ouverture}
          </div>
          <div className="col-md-6">
            <strong>Statut :</strong><br />
            <span className={`badge ${caisseActive.statut === 'ouverte' ? 'bg-success' : 'bg-secondary'}`}>
              {caisseActive.statut}
            </span>
          </div>
        </div>

        <hr />

        {/* Soldes */}
        <div className="row mb-3">
          <div className="col-md-4">
            <strong>Solde initial</strong>
            <div>{caisseActive.solde_initial} F</div>
          </div>
          <div className="col-md-4">
            <strong>Total ventes</strong>
            <div>{caisseActive.total_vente} F</div>
          </div>
          <div className="col-md-4">
            <strong>Solde théorique</strong>
            <div className="fw-bold text-primary">{soldeTheorique} F</div>
          </div>
        </div>

<hr />

<h6 className="fw-bold mb-3">
  <i className="icofont-money-bag me-2"></i>
  Dépenses de la caisse
</h6>

{depenses.length === 0 ? (
  <div className="alert alert-light text-center">
    Aucune dépense enregistrée
  </div>
) : (
  <Table striped bordered hover size="sm">
    <thead>
      <tr>
        <th>#</th>
        <th>Numéro</th>
        <th>Nature</th>
        <th>Bénéficiaire</th>
        <th>Montant</th>
      </tr>
    </thead>
    <tbody>
      {depenses.map((dep, index) => (
        <tr key={dep.id}>
          <td>{index + 1}</td>
          <td>{dep.numerodepense}</td>
          <td>{dep.natureoperation}</td>
          <td>{dep.beneficiaire}</td>
          <td className="text-danger fw-bold">
            - {dep.montant} F
          </td>
        </tr>
      ))}
    </tbody>
  </Table>
)}

<div className="alert alert-warning mt-3">
  <strong>Total dépenses :</strong> {totalDepenses} F
</div>

<hr />

<h6 className="fw-bold mb-3">
  <i className="icofont-money-bag me-2"></i>
  Autres recettes de la caisse
</h6>

{recettes.length === 0 ? (
  <div className="alert alert-light text-center">
    Aucune recette enregistrée
  </div>
) : (
  <Table striped bordered hover size="sm">
    <thead>
      <tr>
        <th>#</th>
        <th>Numéro</th>
        <th>Nature</th>
        <th>Provenance</th>
        <th>Montant</th>
      </tr>
    </thead>
    <tbody>
      {recettes.map((rec, index) => (
        <tr key={rec.id}>
          <td>{index + 1}</td>
          <td>{rec.numeroRecette}</td>
          <td>{rec.natureoperation}</td>
          <td>{rec.provenance}</td>
          <td className="text-success fw-bold">
            + {rec.montant} F
          </td>
        </tr>
      ))}
    </tbody>
  </Table>
)}

<div className="alert alert-warning mt-3">
  <strong>Total recette :</strong> {totalRecettes} F
</div>

        <hr />


        {/* Saisie montant physique */}
        <div className="mb-3">
          <label className="form-label fw-bold">
            Montant physique en caisse
          </label>
          <input
            type="number"
            className="form-control"
            value={montantPhysique}
            onChange={(e) => setMontantPhysique(e.target.value)}
            placeholder="Entrer le montant compté"
          />
        </div>

<div className="alert alert-info">
  <div><strong>Solde initial :</strong> {caisseActive.solde_initial} F</div>
  <div><strong>Total ventes :</strong> {caisseActive.total_vente} F</div>
  <div><strong>Total dépenses :</strong> {totalDepenses} F</div>
  <div><strong>Total autres recettes :</strong> {totalRecettes} F</div>
  <hr />
  <div><strong>Solde théorique :</strong> {soldeTheorique} F</div>
  <div><strong>Montant physique :</strong> {montantPhysique || 0} F</div>
  <div>
    <strong>Écart :</strong>{" "}
    <span className={ecart === 0 ? "text-success" : "text-danger"}>
      {ecart} F
    </span>
  </div>
</div>
 
        {/* Écart */}
        {montantPhysique !== '' && (
          <div className={`alert ${ecart === 0 ? 'alert-success' : 'alert-warning'}`}>
            <strong>Écart :</strong> {ecart} F
          </div>
        )}

        {/* Rapport */}
        <div className="mb-3">
          <label className="form-label fw-bold">
            Rapport / Observation
          </label>
          <textarea
            className="form-control"
            rows="3"
            value={rapport}
            onChange={(e) => setRapport(e.target.value)}
            placeholder="Expliquer l'écart s'il y en a..."
          />
        </div>
      </>
    )}
  </Modal.Body>

  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowCaisseModal(false)}>
      <i className="icofont-close"></i> Annuler
    </Button>

    {caisseActive?.statut === 'ouverte' && (
      <Button variant="success" onClick={handleFermerCaisse}>
        <i className="icofont-lock"></i> Fermer la caisse
      </Button>
    )}
    {caisseActive?.statut === 'fermée' && (
      <Button variant="primary" onClick={imprimerXCaisseDepuisModal}>
        <i className="icofont-print"></i> Imprimer le rapport X-Caisse
      </Button>
    )}
  </Modal.Footer>
</Modal>

      <ToastContainer />
    </LayoutFastfood2>

    
  );
};

export default Caisse;
