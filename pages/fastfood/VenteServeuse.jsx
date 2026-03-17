import LayoutFastfood from '@/components/LayoutFastfood';
import LayoutFastfood2 from '@/components/LayoutFastfood2';
import { IMAGE_URL, StaticIP } from '@/config/staticip';
import { AuthContext } from '@/context/authContext';
import axios from 'axios';
import React, { useContext, useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Modal, Button } from "react-bootstrap";
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import LastVenteModal from './LastVenteModal';
import LastVenteServeuseModal from './LastVenteServeuseModal';

const VenteServeuse = () => {
  const [categories, setcategories] = useState([]);
  const [venteType, setVenteType] = useState('Simple');
  const [tables, setTables] = useState([]);
  const [salons, setSalons] = useState([]);
  const [moyenpaiement, setMoyenpaiements] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [selectedSalon, setSelectedSalon] = useState('');
  const [selectedMp, setSelectedMp] = useState('');
  const [montantlivraison, setmontantlivraison] = useState(0);
  const [montantsalon, setmontantsalon] = useState(0);
  const [reduction, setreduction] = useState(0);
  const [nomclient, setNomclient] = useState("");
  const [datevente, setdatevente] = useState('')
  const [barcode, setBarcode] = useState('');

  const [showProduitModal, setShowProduitModal] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);


  // const [soldeCaisse, setSoldeCaisse] = useState(0);

  // const [totalVente, setTotalVente] = useState(0);



  useEffect(() => {
    // Date du jour au format YYYY-MM-DD
    const today = new Date().toISOString().split("T")[0];
    setdatevente(today);
  }, []);

  useEffect(() => {
    if (venteType === "GOZEM") {
      setmontantlivraison(500);
    } else {
      setmontantlivraison(0);
    }
    if (venteType !== "Salon"){
        setmontantsalon(0);
    }else{
        setmontantsalon(montantsalon);
    }
  }, [venteType]);

  const handleSalonChange = (e) => {
    const salonId = e.target.value;
    setSelectedSalon(salonId);

    // On cherche l'objet salon complet dans la liste
    const salonSelectionne = salons.find(s => s.id === parseInt(salonId));

    if (salonSelectionne) {
        setmontantsalon(salonSelectionne.prix);
    } else {
        setmontantsalon(0);
    }
};
  // Récupération des catégories
  const fetchcategories = async () => {
    try {
      const response = await axios.get(`${StaticIP}api/categorie/liste2`);
      if (response.data.Status) {
        setcategories(response.data.Result);
      } else {
        alert("Erreur lors de la récupération des catégories");
      }
    } catch (err) {
      alert("Une erreur est survenue lors de la récupération des catégories");
      console.error(err);
    }
  };
  useEffect(() => {
    fetchcategories();
  }, []);

  const [produits, setproduits] = useState([]);
  const fetchproduits = async () => {
    try {
      const response = await axios.get(`${StaticIP}api/uniteconversion/liste2`);
      if (response.data.Status) {
        setproduits(response.data.Result);
      } else {
        alert("Erreur lors de la récupération des produits");
      }
    } catch (err) {
      alert("Une erreur est survenue lors de la récupération des produits");
      console.error(err);
    }
  };
  useEffect(() => {
    fetchproduits();
  }, []);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState(''); // Champ de recherche
  const [cart, setCart] = useState([]);

  // Filtrer les produits par catégorie et par recherche sur la désignation
  const produitsParCategorie = produits.filter(
  (p) => p.categorie_id === activeCategory
);

const produitsUniques = Array.from(
  new Map(produitsParCategorie.map(item => [item.id, item])).values()
);

  // Ajouter un produit au panier
  const addToCart = (produit) => {
    const existingItem = cart.find(
      (item) => item.id === produit.id && item.ulibelle === produit.ulibelle
    );
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.id === produit.id && item.ulibelle === produit.ulibelle
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { ...produit, quantity: 1 }]);
    }
  };

  const addToCartByBarcode = (code) => {
  if (!code) return;

  const produit = produits.find(
    (p) => p.code_barre === code
  );

  if (produit) {
    addToCart(produit);
    toast.success(`${produit.designation} ajouté`);
  } else {
    toast.error("Produit introuvable !");
  }
};

  // Modifier la quantité dans le panier
const updateQuantity = (id, unite, delta) => {
    setCart(
      cart
        .map((item) =>
          item.id === id && item.unite === unite
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Calculer le total
  const calculateTotal = () => {
    const totalPanier = cart.reduce((total, item) => total + Number(item.prix) * Number(item.quantity), 0);
    return totalPanier + Number(montantlivraison) + Number(montantsalon) - Number(reduction);
  };

  const { currentUser } = useContext(AuthContext);
  const [userid, setuserId] = useState(null);
  const [emplacement_id, setemplacement] = useState(null);
  useEffect(() => {
    if (currentUser) {
      setuserId(currentUser.id);
      setemplacement(currentUser.emplacement_id);
    }
  }, [currentUser]);

  //  const fetchSolde = async () => {
  //     try {
  //       const res = await axios.get(`${StaticIP}api/caisse/solde/${userid}`);

  //       console.log('res.data');
  //       console.log(res.data);
  //       setSoldeCaisse(res.data.solde_actuel);
  //       setTotalVente(res.data.total_vente);
  //     } catch (err) {
  //       console.error("Erreur récupération solde caisse:", err);
  //     }
  //   };
  // useEffect(() => {
  //   // Récupérer le solde de la caisse ouverte
   

  //   if (userid) fetchSolde();
  // }, [userid]);

  const [error2, seterror2] = useState([]);
  const handleSubmit = async (e) => {
    if (cart.length === 0) {
      toast.error("Le panier est vide !");
      return;
    }
    e.preventDefault();
    try {
      const venteData = {
        date: datevente,
        statut: "En cours",
        montant: calculateTotal(),
        userid: userid,
        emplacement_id: emplacement_id,
        lignes: cart.map((item) => ({
          produit_id: item.id,
          prix_unitaire: item.prix,
          quantite: item.quantity,
          unite: item.unite,
          montligne: item.prix * item.quantity,
          userid: userid,
        })),
      };

      const response = await axios.post(`${StaticIP}api/vente/nouveau2`, 
        {venteData, venteType, selectedTable, selectedSalon,selectedMp, montantlivraison, montantsalon, reduction, nomclient});

      if (response.status === 201) {
        toast.success('Vente enregistrée avec succès !');
        setCart([]);
        seterror2([]);
        // fetchSolde();

      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      if (error.response && error.response.data && error.response.data.erreurs) {
        // Affiche chaque erreur dans un toast séparé (ou une seule concaténée)
        error.response.data.erreurs.forEach((err) => {
          toast.error(err);
        });
      } else {
        // Erreur inconnue
        toast.error("Une erreur est survenue !");
      }
    }
    
  };

  const [showModal, setShowModal] = useState(false);
  const [venteDetails, setVenteDetails] = useState(null);

  const fetchDerniereVente = async () => {
    try {
      const response = await axios.get(`${StaticIP}api/vente/derniere_vente/${userid}`);
      setVenteDetails(response.data);
      setShowModal(true);
    } catch (error) {
      console.error("Erreur lors de la récupération des détails de la vente :", error);
      alert("Impossible de récupérer les détails de la vente.");
    }
  };

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const response = await axios.get(`${StaticIP}api/table/liste`);
        setTables(response.data.Result);
      } catch (err) {
        console.error("Erreur lors de la récupération des tables", err);
      }
    };
    fetchTables();
  }, []);

  useEffect(() => {
    const fetchSalon = async () => {
      try {
        const response = await axios.get(`${StaticIP}api/salon/liste`);
        setSalons(response.data.Result);
      } catch (err) {
        console.error("Erreur lors de la récupération des salons", err);
      }
    };
    fetchSalon();
  }, []);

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

  const activeCategoryObj = categories.find(
    (cat) => cat.id === activeCategory
  );

  const [categoryQuery, setCategoryQuery] = useState("");
  const filteredCategories = categories.filter((cat) =>
    cat.libelle.toLowerCase().includes(categoryQuery.toLowerCase())
  );
  const [showModalLastVente, setShowModalLastVente] = useState(false);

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

      const imprimerRecu = async (venteDetails) => {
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
              
              <div class="center bold">Tél : ${config.contacts}</div>
              <div class="center bold">*** ATTENTION CECI N'EST PAS LA FACTURE DEFINITIVE ***</div>
              <hr />
              <div class="ligne"><span>Nom du client:</span><span>${venteDetails.vente.nomclient}</span></div>
              <div class="ligne"><span>Date:</span><span>${new Date(venteDetails.vente.date).toLocaleString()}</span></div>
              <div class="ligne"><span>Vente:</span><span>#${venteDetails.vente.numero}</span></div>
              <div class="ligne"><span>Type:</span><span>${venteDetails.vente.type_vente}</span></div>
              ${venteDetails.vente.table ? `<div class="ligne"><span>Table:</span><span>${venteDetails.vente.table.reference}-${venteDetails.vente.table.emplacement}</span></div>` : ''}
              ${venteDetails.vente.salon ? `<div class="ligne"><span>Salon:</span><span>${venteDetails.vente.salon.reference}</span></div>` : ''}
              <hr />
              <div class="bold">DÉTAILS</div>
              ${venteDetails.lignes.map(ligne => `
                <div class="ligne">
                  <span>${ligne.produit?.designation} x${ligne.quantite}</span>
                  <span>${ligne.montligne.toLocaleString()} F</span>
                </div>
              `).join('')}
              <hr />
              ${venteDetails.vente.montantlivraison > 0 ? `
                <div class="ligne">
                  <span>Autres frais:</span>
                  <span>${venteDetails.vente.montantlivraison.toLocaleString()} F</span>
                </div>
              ` : ''}
              ${venteDetails.vente.montantsalon > 0 ? `
                <div class="ligne">
                  <span>Salon :</span>
                  <span>${venteDetails.vente.montantsalon.toLocaleString()} F</span>
                </div>
              ` : ''}
              <div class="ligne"><span>Réduction:</span><span>${parseInt(venteDetails.vente.reduction).toLocaleString()} F CFA</span></div>
              <div class="ligne bold"><span>Total:</span><span>${parseInt(venteDetails.vente.montant).toLocaleString()} F CFA</span></div>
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


  return (
    <LayoutFastfood2>
        <div className="row" style={{ marginTop : '-35px' }}>
            
            {/* <div className="row w-75 mt-4 flex align-items-center justify-content-start">
               <div className="col-md-6 text-center">
   <label className='text-white'><strong>Solde actuel de la caisse :</strong> {soldeCaisse} FCFA</label>
          
            </div>
             <div className="col-md-4 text-center">
                 <label className='text-white'><strong>Total vente :</strong> {totalVente} FCFA</label>
          
           
          </div>
            </div> */}
          {/* Catégories */}
         
          {/* Panier */}
          <div className="row">
  {/* Colonne catégories */}
  <div className="col-md-8">
    <nav className="sticky-sidebar">
      {/* Recherches */}
      <div className="row mb-2">
        <div className="col-md-6">
          <input
            type="text"
            className="form-control"
            placeholder="Filtrer les catégories..."
            value={categoryQuery}
            onChange={(e) => setCategoryQuery(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <input
            type="text"
            className="form-control"
            placeholder="Scanner le code-barres..."
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addToCartByBarcode(barcode.trim());
                setBarcode('');
              }
            }}
            autoFocus
          />
        </div>
      </div>

      {/* Liste des catégories */}
      <div className="row">
        {filteredCategories.map((cat) => (
          <div className="col-md-3 mb-2" key={cat.id}>
            <div
              className="card text-center"
              style={{ cursor: "pointer" }}
              onClick={() => {
                setActiveCategory(cat.id);
                setShowProduitModal(true);
              }}
            >
              <div className="card-body">
                <div className="categorie-image">
                  <img
                    src={`${IMAGE_URL}parentheseuploads/categories/${cat.image}`}
                    className="categorie-img"
                  />
                </div>
                <h6 style={{ fontWeight: 700, fontSize: 12 }}>{cat.libelle}</h6>
              </div>
            </div>
          </div>
        ))}
      </div>
    </nav>
  </div>

  {/* Colonne panier */}
  <div className="col-md-4">
    <nav className="sticky-sidebar">
      <form onSubmit={handleSubmit}>
        <div className="card sticky-sidebar-panier" style={{ backgroundColor: "#f1f1f1" }}>
          <div className="card-body panier-body-scroll">
            {cart.length ? (
              <ul className="list-group" style={{ marginTop: -15 }}>
                {cart.map((item) => (
                  <li
                    key={`${item.id}-${item.unite}`}
                    className="list-group-item d-flex justify-content-between align-items-center"
                    style={{ fontSize: 12, margin: 0, width: "100%", marginLeft: -15 }}
                  >
                    <div>
                      <strong>{item.designation}</strong>
                      <br />
                      Qté: <b style={{ color: "red" }}>{item.quantity}</b> - {item.unite}
                    </div>
                    <div>
                      <button
                        type="button"
                        className="btn btn-sm btn-success me-2"
                        onClick={() => updateQuantity(item.id, item.unite, 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => updateQuantity(item.id, item.unite, -1)}
                      >
                        -
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <span>Votre panier ne contient aucun produit.</span>
            )}
          </div>

          {/* Footer du panier */}
          <div className="card-footer panier-footer-fixed">
            {/* Date vente */}
            <div className="mb-3" hidden>
              <label><b>Date vente :</b></label>
              <input type="date" className="form-control" value={datevente} onChange={(e) => setdatevente(e.target.value)} />
            </div>

            {/* Type de vente */}
            <div className="mb-3">
              <h5 style={{ fontSize: 13, fontWeight: 700 }}>Type de vente :</h5>
              {['Simple','Emporté','GOZEM','VIP','Table','Salon'].map((type) => (
                <label key={type} className="me-3">
                  <input
                    type="radio"
                    name="venteType"
                    value={type}
                    checked={venteType === type}
                    onChange={() => setVenteType(type)}
                  /> {type}
                </label>
              ))}
            </div>

            {/* Table / Salon dynamique */}
            {venteType === 'Table' && (
              <div className="mb-3">
                <label><b>Référence de la table :</b></label>
                <select className="form-control" value={selectedTable} onChange={(e) => setSelectedTable(e.target.value)}>
                  <option value="">Sélectionner une table</option>
                  {tables.map((t) => <option key={t.id} value={t.id}>{t.reference} - {t.emplacement}</option>)}
                </select>
              </div>
            )}
            {venteType === 'Salon' && (
              <div className="mb-3">
                <label><b>Référence du salon :</b></label>
                <select className="form-control" value={selectedSalon} onChange={handleSalonChange}>
                  <option value="">Sélectionner un salon</option>
                  {salons.map((s) => <option key={s.id} value={s.id}>{s.reference} - {s.prix} F</option>)}
                </select>
              </div>
            )}

            {/* Moyen de paiement */}
            <div className="mb-3" hidden>
              <label><b>Moyen de paiement :</b></label>
              <select className="form-control" value={selectedMp} onChange={(e) => setSelectedMp(e.target.value)}>
                <option value="">Sélectionner un moyen de paiement</option>
                {moyenpaiement.map((mp) => <option key={mp.id} value={mp.id}>{mp.libelle}</option>)}
              </select>
            </div>

            {/* Nom client / Réduction */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label><b>Nom du client :</b></label>
                <input className="form-control" value={nomclient} onChange={(e) => setNomclient(e.target.value)} />
              </div>
              <div className="col-md-6 mb-3" hidden>
                <label><b>Réduction (F):</b></label>
                <input className="form-control" value={reduction} onChange={(e) => setreduction(Number(e.target.value) || 0)} />
              </div>
            </div>

            {/* Total */}
            <h5 className="mt-3 text-end" style={{ color: '#c92047', fontWeight: 600 }}>
              Total : {calculateTotal()} F
            </h5>

            <button className="btn btn-warning w-100 mt-2">
              <i className="icofont-plus-circle"></i> Créer la commande
            </button>
          </div>
        </div>
      </form>

      {/* Boutons factures / dernières ventes */}
      <div className="row mt-3">
        <div className="col-6" hidden>
          <div className="card">
            <button className="btn btn-info w-100" onClick={fetchDerniereVente}>
              <i className="icofont-list"></i> Facture
            </button>
          </div>
        </div>
        <div className="col-12">
          <div className="card">
            <button className="btn btn-dark w-100" onClick={() => setShowModalLastVente(true)}>
              <i className="icofont-shopping-cart"></i> Mes Commandes
            </button>
          </div>
        </div>
      </div>
    </nav>
  </div>
</div>

        </div>
        <ToastContainer />
        <div id='modal-content'>
          <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
            <Modal.Header closeButton>
              <Modal.Title>Facture vente</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {venteDetails ? (
                <div id="printable-area">
                  <div className="text-center mb-4">
                    <h3>{config?.nom_entreprise}</h3>
                    <p>N° : {venteDetails.vente.numero}</p>
                    <p>Date : {new Date(venteDetails.vente.date).toLocaleString()}</p>
                    <hr />
                  </div>
                  <table className="table table-bordered">
                    <thead>
                      <tr>
                        <th>Article</th>
                        <th>Qté</th>
                        <th>PU</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {venteDetails.lignes.map((ligne) => (
                        <tr key={ligne.id}>
                          <td> {ligne.produit?.designation || "Produit #" + ligne.produit_id} - [{ligne.unite}]</td>
                          <td>{ligne.quantite}</td>
                          <td>{ligne.prix_unitaire.toLocaleString()} F</td>
                          <td>{ligne.montligne.toLocaleString()} F</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td></td>
                        <td></td>
                        <td>Total</td>
                        <td><b>{(venteDetails.vente.montant).toLocaleString()}</b></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ) : (
                <p>Chargement des détails de la vente...</p>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="danger" onClick={() => setShowModal(false)}>
                Fermer
              </Button>
              <Button variant="info" onClick={() => imprimerRecu(venteDetails)} >
                Imprimer
              </Button>
            </Modal.Footer>
          </Modal>

          <Modal
  show={showProduitModal}
  onHide={() => setShowProduitModal(false)}
  size="lg"
>
  <Modal.Header closeButton>
    <Modal.Title>
      {activeCategoryObj ? activeCategoryObj.libelle : "Articles"}
    </Modal.Title>
  </Modal.Header>

  <Modal.Body>
    {/* Recherche */}
    <input
      type="text"
      className="form-control mb-2"
      placeholder="Recherche article..."
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
    />

   
       <div className="row">
         {produitsUniques
           .filter((p) =>
             p.designation.toLowerCase().includes(searchQuery.toLowerCase())
           )
           .map((produit) => 
             
             { console.log(produit)
               
               return (
             <div
               className="col-md-3 mb-2"
               key={produit.id}
               onClick={() => {
                 addToCart(produit);
                 toast.success(`${produit.designation} ajouté`);
               }}
               style={{ cursor: "pointer" }}
             >
               <div className="card">
                 <div className="card-body">
                   <h6 style={{ fontSize: "12px", fontWeight: "700" }}>
                     {produit.designation}
                   </h6>
                   <span className="badge bg-success">
                     {produit.unite}
                   </span>{" "}
                   - {produit.prix} F
                 </div>
               </div>
             </div>
           )})}
       </div>
  </Modal.Body>

  <Modal.Footer>
    <Button variant="danger" onClick={() => setShowProduitModal(false)}>
      <i className='icofont-close'></i> Fermer
    </Button>
  </Modal.Footer>
</Modal>

                <LastVenteServeuseModal
                    show={showModalLastVente}
                    onHide={() => setShowModalLastVente(false)}
                    userid = {currentUser?.id}
                />

        </div>
    </LayoutFastfood2>
  );
};

export default VenteServeuse;
