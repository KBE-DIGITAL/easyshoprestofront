import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { IMAGE_URL, StaticIP } from "@/config/staticip";
import { AuthContext } from "@/context/authContext";
import LayoutFastfood from "@/components/LayoutFastfood";
import BreadCrumb from "@/components/BreadCrumb";
import { Modal, Button, Table } from "react-bootstrap";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import LayoutFastfood2 from "@/components/LayoutFastfood2";
import { useRouter } from "next/router";


export default function LastVenteModal({ show, onHide, userid }) {
    const router = useRouter();

    const [statut, setStatut] = useState("Non offert");
    const [ventes, setVentes] = useState([]);
    const [totalvente, settotalvente] = useState(0);
    const [totalreductions, settotalreductions] = useState(0);
     const { currentUser } = useContext(AuthContext)
    /*const [userid, setuserId] = useState(null)
    useEffect(() => {
        if (currentUser) {
            setuserId(currentUser.id);
        }
    }, [currentUser]);*/

    const fetchVentes = async () => {
        if (!userid) return;
        try {
            const response = await axios.get(`${StaticIP}api/vente/dernieres-ventes-50/${userid}`)
            setVentes(response.data.ventes);
            //settotalvente(response.data.totalvente);
            settotalreductions(response.data.totalreductions);
        } catch (error) {
            console.error("Erreur lors de la récupération des ventes :", error);
        }
    };

    useEffect(() => {
    if (show && userid) {
        fetchVentes();
    }
}, [show, userid]);

const [config, setconfig] = useState(null);
    // Récupération des config 
    const fetchconfig = async () => {
        //setLoading(true);
        try {
            const response = await axios.get(`${StaticIP}api/config/liste`);
            if (response.data.Status) {
                setconfig(response.data.Result);
            } else {
                console.error("Erreur lors de la récupération des config");
            }
        } catch (err) {
            console.error("Une erreur est survenue lors de la récupération des config");
            console.error(err);
        } finally {
            //setLoading(false);
        }
    };

    useEffect(() => {
        fetchconfig();
    }, []);

    const imprimerRecu = async (vente) => {
        // Charger le logo en base64
        const getBase64Image = (url) => {
            return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.onload = function () {
                const reader = new FileReader();
                reader.onloadend = function () {
                resolve(reader.result);
                };
                reader.readAsDataURL(xhr.response);
            };
            xhr.onerror = reject;
            xhr.open('GET', url);
            xhr.responseType = 'blob';
            xhr.send();
            });
        };
        //const logoURL = '/logo_es.png'; // Dans public/
        const logoURL = config?.logo 
            ? `${IMAGE_URL}parentheseuploads/config/${config.logo}` 
            : null;

        const logoBase64 = logoURL ? await getBase64Image(logoURL) : null;
        const win = window.open(
            '',
            'PRINT',
            'width=300,height=600,top=0,left=0'
        );
        const contenu = `
          <html>
            <head>
              <style>
                @page {
                    size: 80mm auto;
                    margin: 0;
                }

                body {
                    margin: 0;
                    padding: 4px;
                    width: 80mm;
                    font-family: monospace;
                    font-size: 15px;
                }
                html {
                    margin: 0;
                    padding: 0;
                }
                img {
                    max-width: 100%;
                }
                .center {
                  text-align: center;
                }
                .bold {
                  font-weight: bold;
                }
                hr {
                  border: none;
                  border-top: 1px dashed #000;
                  margin: 5px 0;
                }
                .ligne {
                  display: table;
                    width: 100%;
                    }
                    .ligne span {
                    display: table-cell;
                    }
                    .ligne span:last-child {
                    text-align: right;
                }
                .logo {
                    max-height: 80px;
                    max-width: 200px;
                }
                .logozone{
                    margin-top: -10px;
                }
              </style>
            </head>
            <body>

              ${logoBase64 ? `
                    <div class="center logozone bold">
                        <img src="${logoBase64}" class="logo" />
                    </div>
                    ` : `${config?.nom_entreprise}`
                }
                ${config?.activites ? `
                    <div class="center logozone2">
                    ${config?.nom_entreprise} 
                    </div> ` : ` `
                }
              
              <div class="center bold">Tél : ${config.contacts}</div>
              ${vente.statut =="En cours" ? `<div class="center bold">*** ATTENTION CECI N'EST PAS LA FACTURE DEFINITIVE ***</div>` : ''}
              <hr />
              <div class="ligne"><span><b>Vendeur:</b></span><span><b>${vente.user?.nom}</b></span></div>
              <div class="ligne"><span>Nom du client:</span><span>${vente.nomclient}</span></div>
              <div class="ligne"><span>Date:</span><span>${new Date(vente.date).toLocaleString()}</span></div>
              <div class="ligne"><span>Vente:</span><span>#${vente.numero}</span></div>
              <div class="ligne"><span>Type:</span><span>${vente.type_vente}</span></div>
              ${vente.table ? `<div class="ligne"><span>Table:</span><span>${vente.table.reference}-${vente.table.emplacement}</span></div>` : ''}
              ${vente.salon ? `<div class="ligne"><span>Salon:</span><span>${vente.salon.reference}</span></div>` : ''}
              <hr />
              <div class="bold">DÉTAILS</div>
              ${vente.lignevente.map(ligne => `
                <div class="ligne">
                  <span>${ligne.produit?.designation} x${ligne.quantite}</span>
                  <span>${parseFloat(ligne.montligne).toLocaleString()} F</span>
                </div>
              `).join('')}
              <hr />
              ${vente.montantlivraison > 0 ? `
                <div class="ligne">
                  <span>Autres frais:</span>
                  <span>${vente.montantlivraison.toLocaleString()} F</span>
                </div>
              ` : ''}
              ${vente.montantsalon > 0 ? `
                <div class="ligne">
                  <span>Salon :</span>
                  <span>${vente.montantsalon.toLocaleString()} F</span>
                </div>
              ` : ''}
              <div class="ligne"><span>Réduction:</span><span>${parseFloat(vente.reduction).toLocaleString()} F</span></div>
              <div class="ligne bold"><span>Total:</span><span>${parseFloat(vente.montant).toLocaleString()} F</span></div>
              ${vente.statut =="Validé" ? `
              <div class="ligne"><span>Montant remis:</span><span>${parseFloat(vente.montantremis).toLocaleString()} F</span></div>
              <div class="ligne"><span>Montant rendu:</span><span>${parseFloat(vente.reliquat).toLocaleString()} F</span></div>` : ''}
              <hr />
              ${vente.statut =="Validé" ? `<div class="center bold">*** Merci d'être passé. À bientôt ! ***</div>` : ''}
            </body>
          </html>
        `;
        win.document.write(contenu); 
        win.document.close();
        win.onload = () => {
            
            win.focus();
            win.print();
            win.close();
            
        };
      };
      const handleViewModif = (id) => {
        router.push(`/fastfood/modifiervente/${id}`); // Redirige vers la page ModifierVente avec l'ID
      };


      const [venteIdToCancel, setVenteIdToCancel] = useState(null);
    const [showModal, setShowModal] = useState(false); //POUR ANNULATION DE VENTE
    const [showModalvalider, setShowModalvalider] = useState(false); //POUR VALIDATION DE VENTE

    const handleCancelVente = async () => {
        try {
            await axios.post(`${StaticIP}api/vente/annuler/${venteIdToCancel}`);
            setShowModal(false);
            toast.success('Vente annulée avec succès !');
            fetchVentes(); // Rafraîchir la liste après annulation
        } catch (error) {
            console.error("Erreur d'annulation :", error);
        }
    };

    const [montantRemis, setMontantRemis] = useState("");
    const [reliquat, setReliquat] = useState(0);
      const [moyenpaiement, setMoyenpaiements] = useState([]);
      const [totalVente, setMontanttotal] = useState(0);
      const [selectedMp, setSelectedMp] = useState("")


    useEffect(() => {
    const fetchMp = async () => {
      try {
        const response = await axios.get(`${StaticIP}api/moyenpaiement/liste`);
        setMoyenpaiements(response.data.Result);
      } catch (err) {
        console.error("Erreur lors de la récupération des moyens de paiement", err);
      }
    };
    fetchMp();
  }, []);
    // Calcul automatique du reliquat
    useEffect(() => {
        const remis = parseFloat(montantRemis) || 0;
        setReliquat(remis - totalVente);
    }, [montantRemis, totalVente]);

    /*const handleValidateVente = async () => {
        if (!selectedMp) {
            toast.error('Veuillez sélectionner le moyen de paiement !');
            return;
        }
        if (montantRemis < totalVente) {
            toast.error('Le montant remis doit être supérieur au total de la vente !');
            return;
        }
        try {
            await axios.post(`${StaticIP}api/vente/valider/${venteIdToCancel}`, {
            moyenpaiement: selectedMp,
            montantremis: montantRemis,
            reliquat: reliquat
        });
            setShowModalvalider(false);
            setMontantRemis(0);
            toast.success('Vente validée avec succès !');
            fetchVentes(); // Rafraîchir la liste après validation
        } catch (error) {
            console.error("Erreur de validation :", error);
        }
    };*/
    const handleValidateVente = async () => {
    if (!selectedMp) {
        toast.error('Veuillez sélectionner le moyen de paiement !');
        return;
    }
    const montantSaisi = Number(montantRemis);
    const totalA_Payer = Number(totalVente);
    if (montantSaisi < totalA_Payer) {
        toast.error('Le montant remis doit être supérieur au total de la vente !');
        return;
    }

    try {
        const response = await axios.post(`${StaticIP}api/vente/valider/${venteIdToCancel}`, {
            statut_offre: statut,
            moyenpaiement: selectedMp,
            montantremis: montantSaisi,
            reliquat: reliquat
        });

        // Si on arrive ici, c'est que le statut est 200 (Succès)
        setShowModalvalider(false);
        setMontantRemis(0);
        toast.success(response.data.message || 'Vente validée avec succès !');
        fetchVentes(); 

    } catch (error) {
        console.error("Erreur de validation :", error);
        // EXTRACTION DU MESSAGE DU BACKEND
        // Axios place la réponse du serveur dans error.response
        const messageErreur = error.response?.data?.message || "Une erreur est survenue lors de la validation";
        // On affiche le message précis ("Aucune caisse ouverte trouvée !")
        toast.error(messageErreur);
    }
};

    const [showModalsupprimer, setShowModalsupprimer] = useState(false); //POUR SUPP DE VENTE
      const handleSupprimerVente = async () => {
        try {
            const response = await axios.delete(`${StaticIP}api/vente/supprimer/${venteIdToCancel}`);
            setShowModalsupprimer(false);
            toast.success('Vente supprimée avec succès !');
            // Rafraîchir avec current values
            fetchVentes();
        } catch (error) {
            console.error("Erreur de suppression :", error);
        }
        };


  return (
    <>
    <Modal show={show} onHide={onHide} size="xl" scrollable>
        <Modal.Header closeButton>
          <Modal.Title>
            Mes dernières ventes
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          
            <Table bordered>
              <thead>
                <tr className="bg-gray-100">
                    <th className="border p-2">N°</th>
                    <th className="border p-2">Caissier</th>
                    <th className="border p-2">Type vente</th>
                    <th className="border p-2">Table</th>
                    <th className="border p-2">Date</th>
                    <th className="border p-2">Montant</th>
                    <th className="border p-2">Détails</th>
                    <th className="border p-2">Statut</th>
                    <th className="border p-2">Actions</th>
                </tr>
            </thead>

              <tbody>
                {ventes.length > 0 ? (
                    ventes.map((vente) => (
                        <tr key={vente.id} className="border-b">
                            <td>{vente.numero}</td>
                            <td style={{textAlign:'center'}}>{vente.user ? `${vente.user.nom}` : ''}</td>
                            <td style={{textAlign:'center'}}>{vente.type_vente}</td>
                            <td style={{textAlign:'center'}}>
                                {vente.table ? `${vente.table.reference} - ${vente.table.emplacement}` : ''}
                                {vente.salon ? `${vente.salon.reference} - ${vente.salon.prix}` : ''}
                            </td>
                            <td className="border p-2">{new Date(vente.date).toLocaleDateString()}</td>
                            <td className="border p-2" style={{textAlign:'right'}}>{parseFloat(vente.montant).toLocaleString()}</td>
                            <td className="border p-2">
                                <ul>
                                    {vente.lignevente.map((ligne) => (
                                        <li key={ligne.id} className="text-sm text-gray-600">
                                            {ligne.produit?.designation} - {ligne.quantite} {ligne.unite} ({ligne.montligne.toLocaleString()} F)
                                        </li>
                                    ))}
                                </ul>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                                {
                                    vente.statut == "Validé" && <span className='badge bg-success'>{vente.statut}</span>                                                    }
                                {
                                    vente.statut == "En cours" && <span className='badge bg-warning'>{vente.statut}</span>
                                }
                                {
                                    vente.statut == "Annulé" && <span className='badge bg-danger'>{vente.statut}</span>
                                }

                            </td>
                            <td style={{ textAlign: 'center' }}>
                                {
                                    vente.statut == "Validé" && (currentUser.role == "Admin" || currentUser.role == "Gérant") &&
                                    <button
                                        title="Annuler"
                                        className="btn btn-danger btn-sm ms-1"
                                        onClick={() => {
                                            setVenteIdToCancel(vente.id);
                                            setShowModal(true);
                                        }}
                                    >
                                        <i className="icofont-close"></i>
                                    </button>
                                }
                                {
                                    vente.statut == "En cours" && 
                                    <>
                                    <button type="button" className="btn btn-outline-primary btn-sm" title="Ouvrir/ Modifier commande"
                                        onClick={() => handleViewModif(vente.id)}>
                                            <i className="icofont-cart-alt"></i>
                                    </button>
                                    <button
                                        title="Valider"
                                        className="btn btn-success btn-sm ms-1"
                                        onClick={() => {
                                            setVenteIdToCancel(vente.id);
                                            setMontanttotal(vente.montant);
                                            setShowModalvalider(true);
                                        }}
                                    >
                                        <i className="icofont-check"></i>
                                    </button>
                                    {
                                    currentUser && (currentUser.role == "Admin" || currentUser.role == "Gérant") &&
                                    <>
                                    <button
                                        title="Supprimer"
                                        className="btn btn-outline-danger btn-sm ms-1"
                                        onClick={() => {
                                            setVenteIdToCancel(vente.id);
                                            setShowModalsupprimer(true);
                                        }}
                                    >
                                        <i className="icofont-ui-delete"></i>
                                    </button>
                                    </>
                                    }
                                    </>
                                }
                                
                                    <button
                                    title="Imprimer reçu"
                                    className="btn btn-secondary btn-sm ms-1"
                                    onClick={() => imprimerRecu(vente)}
                                    >
                                    🖨️
                                    </button>
                                
                            </td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan="9" className="text-center p-4">Aucune vente enregistrée</td>
                    </tr>
                )}
            </tbody>
            
            </Table>

        </Modal.Body>

        <Modal.Footer>
          <Button variant="danger" onClick={onHide}>
            <i className="icofont-close"></i> Fermer
          </Button>
        </Modal.Footer>
      </Modal>

      {/** Modal confirmation validation */}
                <Modal show={showModalvalider} onHide={() => setShowModalvalider(false)}>
                        <Modal.Header closeButton>
                            <Modal.Title>Validation de la vente</Modal.Title>
                        </Modal.Header>

                        <Modal.Body>
                            {/* Statut */}
                            <div className="mb-3">
                                <label className="form-label">Statut d'offrande</label>
                               <select
                              className="form-control"
                              value={statut}
                              onChange={(e) => setStatut(e.target.value)}
                              required
                            >
                              <option value="Non offert">Non offert</option>
                              <option value="Non offert">Offert</option>
                            </select>
                            </div>
                            {/* Moyen de paiement */}
                            <div className="mb-3">
                                <label className="form-label">Moyen de paiement</label>
                               <select
                              className="form-control"
                              value={selectedMp}
                              onChange={(e) => setSelectedMp(e.target.value)}
                              required
                            >
                              <option value="">Sélectionner un moyen de paiement</option>
                              {moyenpaiement.map((mp) => (
                                <option key={mp.id} value={mp.id}>{mp.libelle}</option>
                              ))}
                            </select>
                            </div>
                              <div className="mb-3">
                                <label className="form-label">Montant total vente</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    value={totalVente}
                                    readOnly
                                />
                            </div>
                            {/* Montant remis */}
                            <div className="mb-3">
                                <label className="form-label">Montant remis par le client</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    value={montantRemis}
                                    onChange={(e) => setMontantRemis(e.target.value)}
                                    placeholder="Ex: 5000"
                                />
                            </div>

                            {/* Reliquat */}
                            <div className="alert alert-info">
                                <strong>Montant rendu :</strong>{" "}
                                {reliquat >= 0
                                    ? `${reliquat} F`
                                    : `${Math.abs(reliquat)} F manquant`}
                            </div>
                        </Modal.Body>

                        <Modal.Footer>
                            <Button variant="danger" onClick={() => setShowModalvalider(false)}>
                                <i className="icofont-close"></i> Annuler
                            </Button>

                            <Button variant="success" onClick={handleValidateVente}>
                                <i className="icofont-check"></i> Confirmer
                            </Button>
                        </Modal.Footer>
                    </Modal>

                {/** Modal confirmation suppression */}
                <Modal show={showModalsupprimer} onHide={() => setShowModalsupprimer(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title>Confirmation de suppression</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>Voulez-vous vraiment supprimer cette vente ?</Modal.Body>
                    <Modal.Footer>
                        <Button variant="danger" onClick={() => setShowModalsupprimer(false)}>
                            <i className="icofont-close"></i> Annuler
                        </Button>
                        <Button variant="success" onClick={handleSupprimerVente}>
                            <i className="icofont-check"></i> Confirmer
                        </Button>
                    </Modal.Footer>
                </Modal>
                </>
  )
}