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

const ToutesLesVentes = () => {

    const router = useRouter();

    const [ventes, setVentes] = useState([]);
    const [totalvente, settotalvente] = useState(0);
    const [totalreductions, settotalreductions] = useState(0);

    //pour filtre
    const [filtreCaissier, setFiltreCaissier] = useState("");
    const [dateDebut, setDateDebut] = useState("");
    const [dateFin, setDateFin] = useState("");
    const [typevente, settypevente] = useState("");
    const [statut, setstatut] = useState("");

    const [utilisateurs, setutilisateurs] = useState([]); 

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 20; // Nombre de ventes par page

    const { currentUser } = useContext(AuthContext)
    const [userid, setuserId] = useState(null)
    useEffect(() => {
        if (currentUser) {
            setuserId(currentUser.id);
        }
    }, [currentUser]);

    const fetchVentes = async (page) => {
        try {
            const response = await axios.get(`${StaticIP}api/vente/toutes-les-ventes`,
                {
                    params: {
                    page,
                    limit,
                    userId: filtreCaissier || undefined,
                    dateDebut: dateDebut || undefined,
                    dateFin: dateFin || undefined,
                    typevente: typevente || undefined,
                    statut: statut || undefined
                    }
                }
            )
            setVentes(response.data.ventes);
            settotalvente(response.data.totalvente);
            settotalreductions(response.data.totalreductions);
            setTotalPages(response.data.totalPages); 
            //setCurrentPage(response.data.currentPage);
        } catch (error) {
            console.error("Erreur lors de la récupération des ventes :", error);
        }
    };

    useEffect(() => {
  fetchVentes(currentPage);
}, [currentPage, filtreCaissier, dateDebut, dateFin, typevente, statut]);

    const goToPage = (page) => {
        if (page > 0 && page <= totalPages) {
            setCurrentPage(page);
        }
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
    const handleValidateVente = async () => {
        try {
            await axios.post(`${StaticIP}api/vente/valider/${venteIdToCancel}`);
            setShowModalvalider(false);
            toast.success('Vente validée avec succès !');
            fetchVentes(); // Rafraîchir la liste après validation
        } catch (error) {
            console.error("Erreur de validation :", error);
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
        const win = window.open('', '_blank', 'width=330,height=600');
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
                    font-size: 11px;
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
              
              <div class="center bold">Tél : ${config?.contacts}</div>
              <hr />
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
                  <span>${ligne.montligne.toLocaleString()} F</span>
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
              <div class="ligne"><span>Réduction:</span><span>${vente.reduction.toLocaleString()} F CFA</span></div>
              <div class="ligne bold"><span>Total:</span><span>${vente.montant.toLocaleString()} F CFA</span></div>
              <hr />
              <div class="center">Merci d'être passé. À bientôt !</div>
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

    

    const fetchutilisateurs = async () => {
        try {
            const response = await axios.get(`${StaticIP}api/auth/liste2`);
            if (response.data.Status) {
                setutilisateurs(response.data.Result);
            } else {
                console.error("Erreur lors de la récupération des utilisateurs");
            }
        } catch (err) {
            console.error("Une erreur est survenue lors de la récupération des utilisateurs");
            console.error(err);
        } 
    };

    useEffect(() => {
        fetchutilisateurs();
    }, []);

    const resetFiltres = () => {
    setFiltreCaissier("");
    setDateDebut("");
    setDateFin("");
    settypevente("");
    setstatut("");
    setCurrentPage(1);
    };
    
    //fin filtre


    return (
        <LayoutFastfood2>
            <BreadCrumb titre="Toutes les ventes" />
            <div className="card">
                    <div className="card-body">
                        <div className="row g-3 mb-3">                    
                <div className="col-md-3">
                    <label className="form-label">Caissier</label>
                    <select
                    className="form-control"
                    value={filtreCaissier}
                    onChange={(e) => setFiltreCaissier(e.target.value)}
                    >
                    <option value="">-- Tous --</option>
                    {utilisateurs.map(u => (
                        <option key={u.id} value={u.id}>{u.nom}</option>
                    ))}
                    </select>
                </div>
                <div className="col-md-2">
                    <label className="form-label">Type vente</label>
                    <select
                    className="form-control"
                    value={typevente}
                    onChange={(e) => settypevente(e.target.value)}
                    >
                    <option value="">-- Tous --</option>
                    <option value="Simple">Simple</option>
                    <option value="Emporté">Emporté</option>
                    <option value="GOZEM">GOZEM</option>
                    <option value="VIP">VIP</option>
                    <option value="Table">Table</option>
                    <option value="Salon">Salon</option>
                    
                    </select>
                </div>
                <div className="col-md-2">
                    <label className="form-label">Statut</label>
                    <select
                    className="form-control"
                    value={statut}
                    onChange={(e) => setstatut(e.target.value)}
                    >
                    <option value="">-- Tous --</option>
                    <option value="En cours">En cours</option>
                    <option value="Validé">Validé</option>
                    <option value="Annulée">Annulé</option>
                    </select>
                </div>

                <div className="col-md-2">
                    <label className="form-label">Date début</label>
                    <input
                    type="date"
                    className="form-control"
                    value={dateDebut}
                    onChange={(e) => setDateDebut(e.target.value)}
                    />
                </div>

                <div className="col-md-2">
                    <label className="form-label">Date fin</label>
                    <input
                    type="date"
                    className="form-control"
                    value={dateFin}
                    onChange={(e) => setDateFin(e.target.value)}
                    />
                </div>

                <div className="col-md-1">
                    <button hidden
                    className="btn btn-primary w-100"
                    onClick={() => setCurrentPage(1)}
                    >
                    Filtrer
                    </button>
                    <button
                    className="btn btn-primary mt-4"
                    onClick={resetFiltres}
                    >
                        <i className="icofont-refresh"></i>
                    </button>
                </div>
                </div>
                </div>
                </div>
            <div className="row g-3 mb-3">
                <div class="col-xl-12 col-lg-12">
                    <div className="card">
                        <div class="card-header">
                            <h6>Toutes les ventes </h6>
                        </div>
                        <div class="card-body">
                            <table className="table table-responsive border-collapse border border-gray-200">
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
                                                <td style={{textAlign:'center'}}>{vente.table ? `${vente.table.reference} - ${vente.table.emplacement}` : ''}</td>
                                                <td className="border p-2">{new Date(vente.date).toLocaleDateString()}</td>
                                                <td className="border p-2" style={{textAlign:'right'}}>{vente.montant.toLocaleString()}</td>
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
                                                        vente.statut == "Annulée" && <span className='badge bg-danger'>{vente.statut}</span>
                                                    }

                                                </td>
                                                <td style={{ textAlign: 'center' }}>
                                                    {
                                                        vente.statut == "Validé" &&
                                                        <button
                                                            title="Annuler"
                                                            className="btn btn-danger btn-sm"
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
                                                            className="btn btn-success btn-sm"
                                                            onClick={() => {
                                                                setVenteIdToCancel(vente.id);
                                                                setShowModalvalider(true);
                                                            }}
                                                        >
                                                            <i className="icofont-check"></i>
                                                        </button>
                                                        <button
                                                            title="Supprimer"
                                                            className="btn btn-outline-danger btn-sm"
                                                            onClick={() => {
                                                                setVenteIdToCancel(vente.id);
                                                                setShowModalsupprimer(true);
                                                            }}
                                                        >
                                                            <i className="icofont-ui-delete"></i>
                                                        </button>
                                                        </>
                                                    }
                                                    {
                                                        vente.statut == "Validé" &&
                                                        <button
                                                        title="Imprimer reçu"
                                                        className="btn btn-secondary btn-sm ms-1"
                                                        onClick={() => imprimerRecu(vente)}
                                                        >
                                                        🖨️
                                                        </button>
                                                    }
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="9" className="text-center p-4">Aucune vente enregistrée</td>
                                        </tr>
                                    )}
                                </tbody>
                                <tfoot>
                                    <tr>


                                        <td style={{textAlign:'right'}}>Total Vente</td>
                                        <td style={{textAlign:'right'}}>{totalvente.toLocaleString()}</td>
                                        <td style={{textAlign:'right'}}>Total Réductions</td>
                                        <td style={{textAlign:'right'}}>{totalreductions.toLocaleString()}</td>
                                        <td style={{textAlign:'right'}}>Total vente (après remise)</td>
                                        <td style={{textAlign:'right'}}>{(totalvente- totalreductions).toLocaleString()}</td>
                                    </tr>
                                </tfoot>
                            </table>
                            {/* Pagination */}
                            <div style={{ marginTop: "20px", textAlign: "center" }}>
                                <button
                                    onClick={() => goToPage(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    style={{ marginRight: "10px" }}
                                    className="btn btn-warning btn-sm"
                                >
                                    <span aria-hidden="true">&laquo;</span> Précédent
                                </button>
                                <span>Page {currentPage} sur {totalPages}</span>
                                <button
                                    onClick={() => goToPage(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    style={{ marginLeft: "10px" }}
                                    className="btn btn-warning btn-sm"
                                >
                                    Suivant <span aria-hidden="true">&raquo;</span>
                                </button>
                            </div>
                        </div>

                    </div>
                    <ToastContainer />
                </div>

                {/* Modal de confirmation */}
                <Modal show={showModal} onHide={() => setShowModal(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title>Confirmation</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>Voulez-vous vraiment annuler cette vente ?</Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModal(false)}>
                            <i className="icofont-close"></i> Annuler
                        </Button>
                        <Button variant="danger" onClick={handleCancelVente}>
                            <i className="icofont-check"></i> Confirmer
                        </Button>
                    </Modal.Footer>
                </Modal>
                {/** Modal confirmation validation */}
                <Modal show={showModalvalider} onHide={() => setShowModalvalider(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title>Confirmation de validation</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>Voulez-vous vraiment valider cette vente ?</Modal.Body>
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
            </div>

        </LayoutFastfood2>
    )
}

export default ToutesLesVentes