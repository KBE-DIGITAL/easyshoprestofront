import BreadCrumb from '@/components/BreadCrumb';
import CardTitle from '@/components/CardTitle';
import axios from 'axios';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '@/context/authContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Modal, Button, Form, Table } from "react-bootstrap";
import { StaticIP } from '@/config/staticip';
import LayoutFastfood from '@/components/LayoutFastfood';
import LayoutFastfood2 from '@/components/LayoutFastfood2';

const Transfert = () => {
    const { currentUser } = useContext(AuthContext);
    const [userid, setUserId] = useState(null);
    const [showModalProduit, setShowModalProduit] = useState(false);
    const [produits, setProduits] = useState([]);
    const [transfert, settransferts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProduits, setSelectedProduits] = useState([]);
    const [datetransfert, setdatetransfert] = useState(null)
    const [emplacement1, setemplacement1] = useState(null)
    const [emplacement2, setemplacement2] = useState(null)
    const [emplacements, setemplacements] = useState([]);


    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        if (currentUser) {
            setUserId(currentUser.id);
        }
        fetchProduits();
    }, [currentUser]);

    const fetchProduits = async () => {
        try {
            const response = await axios.get(`${StaticIP}api/uniteconversion/listeboissons`);
            if (response.data.Status) {
                setProduits(response.data.Result);
            } else {
                toast.error("Erreur lors de la récupération des produits");
            }
        } catch (err) {
            toast.error("Une erreur est survenue lors de la récupération des produits");
            console.error(err);
        }
    };
    const fetchtransfert = async (page = 1) => {
        try {
            const response = await axios.get(`${StaticIP}api/transfert/liste?page=${page}&limit=5`);
            if (response.data.Status) {
                settransferts(response.data.Result);
                setTotalPages(response.data.Pagination.totalPages);
                setCurrentPage(response.data.Pagination.currentPage);
            } else {
                toast.error("Erreur lors de la récupération des transferts");
            }
        } catch (err) {
            toast.error("Une erreur est survenue lors de la récupération des transferts");
            console.error(err);
        }
    };
    useEffect(() => {
        fetchtransfert(currentPage);
    }, [currentPage]);

    const goToPage = (page) => {
        if (page > 0 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    const fetchemplacements = async (e) => {
        //setLoading(true);
        try {
            const response = await axios.get(`${StaticIP}api/emplacement/liste`);
            if (response.data.Status) {
                setemplacements(response.data.Result);
            } else {
                setError("Erreur lors de la récupération des emplacements");
            }
        } catch (err) {
            setError("Une erreur est survenue lors de la récupération des emplacements");
            console.error(err);
        } /*finally {
            setLoading(false);
        }*/
    };
    useEffect(() => {
        fetchemplacements();
    }, []);

    //fin

    const addProduit = (produit) => {
        setSelectedProduits([...selectedProduits, { ...produit, quantite: 1 }]);
        setShowModalProduit(false);
    };

    const handleChange = (index, field, value) => {
        const updatedProduits = selectedProduits.map((item, i) =>
            i === index ? { ...item, [field]: value } : item
        );
        setSelectedProduits(updatedProduits);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selectedProduits.length === 0) {
            toast.error("Ajoutez au moins un produit");
            return;
        }

        if (emplacement1 === emplacement2) {
            toast.error("Les emplacements sélectionnés ne doivent pas être les mêmes");
            return;
        }
        const transfertData = { userid, date: datetransfert, emplacement1_id : emplacement1, emplacement2_id : emplacement2};
        try {
            const response = await axios.post(`${StaticIP}api/transfert/nouveau`, {
                transfertData,
                lignes: selectedProduits.map(({ id, ...rest }) => ({ ...rest, produit_id: id, transfert_id: undefined, userid }))
            });
            if (response.data.success) {
                toast.success("Transfert enregistré avec succès");
                setSelectedProduits([]);
                fetchtransfert(); // Recharge la liste après enregistrements
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            toast.error("Erreur lors de l'enregistrement");
            console.error(error);
        }
    };

    const [showModaltransfert, setShowModaltransfert] = useState(false);
    const [transfertdetail, settransfertdetail] = useState([]);
    const handleShowtransfert = (id) => {
        setShowModaltransfert(true)
        axios.get(`${StaticIP}api/transfert/lignes/` + id)
            .then(result => {
                if (result.data.Status) {
                    if (result.data.Status) {
                        settransfertdetail(result.data.Result)
                    } else {
                        alert(result.data.Error)
                    }
                }
            })
    }

    const handleCancelTransfert = async (transfertId) => {
        if (!window.confirm("Voulez-vous vraiment annuler ce transfert ?")) {
            return;
        }
        try {
            const response = await axios.put(`${StaticIP}api/transfert/annuler/${transfertId}`);
            if (response.data.success) {
                toast.success("Transfert annulé avec succès !");
                fetchtransfert(); // Recharge la liste après annulation
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            toast.error("Erreur lors de l'annulation du transfert");
            console.error(error);
        }
    };
    

    return (
        <LayoutFastfood2>
            <BreadCrumb titre="transfert boissons" />
            <div className="row g-3 mb-3">
                <div class="col-xl-7 col-lg-7">
                    <div className="card">
                        <CardTitle title="Nouveau" />
                        <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <Button onClick={() => setShowModalProduit(true)} variant='secondary'><i className='icofont-plus'></i> Ajouter un produit</Button>
                                <Table striped bordered hover className="mt-3">
                                    <thead>
                                        <tr>
                                            <td><b>Emplacement source<font color="red">*</font></b>
                                                
                                            <select class="form-control"
                                                onChange={(e) => setemplacement1(e.target.value)}
                                                required
                                            >
                                                <option value=""> Sélectionner</option>
                                                {emplacements.map((emp, index) => (
                                                    <option key={emp.id} value={emp.id}> {emp.nom}</option>
                                                ))}
                                            </select>
                                            </td>
                                            <td><b>Emplacement de destination<font color="red">*</font></b>
                                                
                                            <select class="form-control"
                                                onChange={(e) => setemplacement2(e.target.value)}
                                                required
                                            >
                                                <option value=""> Sélectionner</option>
                                                {emplacements.map((emp, index) => (
                                                    <option key={emp.id} value={emp.id}> {emp.nom}</option>
                                                ))}
                                            </select>
                                            </td>
                                            <td><b>Date transfert<font color="red">*</font></b></td>
                                            <td>
                                                <input type="date" class="form-control"
                                                    onChange={(e) => setdatetransfert(e.target.value)}
                                                    required
                                                />
                                            </td>
                                        </tr>
                                        <tr>
                                            <td colSpan={4}><p>&nbsp;</p></td>
                                        </tr>
                                        <tr>
                                            <th>Produit</th>
                                            <th>Qté</th>
                                            <th colSpan={2}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedProduits.map((produit, index) => (
                                            <tr key={index}>
                                                <td>{produit.designation} - {produit.unite}</td>
                                                <td><input className='form-control' type="number" value={produit.quantite} onChange={(e) => handleChange(index, "quantite", parseFloat(e.target.value))} /></td>
                                                <td colSpan={2}><Button variant="danger" onClick={() => setSelectedProduits(selectedProduits.filter((_, i) => i !== index))}><i className='icofont-trash'></i></Button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                                <Button type="submit" variant="success"><i className='icofont-save'></i> Enregistrer</Button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* LISTE DES transfertS */}

                <div class="col-xl-5 col-lg-5">
                    <div class="card">
                        <CardTitle title="Liste des transferts"/>
                        <div class="card-body">
                            {transfert.length === 0 ? (
                                <p>Aucun transfert trouvé.</p>
                            ) : (
                                <>
                                    <table id="myDataTable" class="table table-hover align-middle mb-0" style={{ width: '100%' }}>
                                        <thead>
                                            <tr>
                                                <th>N°</th>
                                                <th>Empl. source</th>
                                                <th>Destination</th>
                                                <th>Date</th>
                                                <th>Statut</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {transfert.map((transfert, index) => (
                                                <tr key={transfert.id}>
                                                    <td>{index + 1}</td>
                                                    <td>{transfert?.emplacementx?.nom}</td>
                                                    <td>{transfert?.emplacementy?.nom}</td>
                                                    <td>{new Date(transfert.date).toLocaleString()} </td>
                                                    <td>
                                                        { 
                                                            transfert.statut == "Validé" ? 
                                                            <span className='badge bg-success'>{transfert.statut}</span> :
                                                            <span className='badge bg-danger'>{transfert.statut}</span>
                                                        }
                                                    </td>
                                                    <td>
                                                        {
                                                            transfert.statut=='Validé' &&
                                                            <button className="btn btn-danger btn-sm"
                                                                title="Annuler"
                                                                onClick={() => handleCancelTransfert(transfert.id)}>
                                                                <i className='icofont-close' style={{color:"#fff"}}></i>
                                                            </button>
                                                        }
                                                        <button className="btn btn-info btn-sm"
                                                            title="Détails"
                                                            onClick={() => handleShowtransfert(transfert.id)}>
                                                            <i className='icofont-eye' style={{color:"#000"}}></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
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
                                </>
                            )}

                        </div>

                    </div>
                </div>
                {/* FIN LISTE transfert */}


                <ToastContainer />
                <Modal show={showModalProduit} onHide={() => setShowModalProduit(false)} scrollable>
                    <Modal.Header closeButton>
                    <Form.Control type="text" placeholder="Rechercher un produit..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value.toLowerCase())} />
                    </Modal.Header>
                    <Modal.Body>
                        <Table striped bordered hover className="mt-3">
                            <thead>
                                <tr>
                                    <th>N°</th>
                                    <th>Désignation</th>
                                    <th>Uinté</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {produits.filter(p => p.designation.toLowerCase().includes(searchTerm)).map((produit) => (
                                    <tr key={produit.id}>
                                        <td>{produit.id}</td>
                                        <td>{produit.designation}</td>
                                        <td>{produit.unite}</td>
                                        <td><Button variant="secondary" className='btn-sm' onClick={() => addProduit(produit)} style={{fontSize:'11px'}}>
                                             Ajouter</Button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="danger" onClick={() => setShowModalProduit(false)}>Fermer</Button>
                    </Modal.Footer>
                </Modal>

                {/* Lignes ou detail transfert */}
                <Modal show={showModaltransfert} tabIndex='-1' size='lg' scrollable>
                    <Modal.Header>
                        <Modal.Title style={{ fontSize: '13px', fontWeight: '700', textAlign: 'center' }}>
                            Lignes transfert
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body key={transfertdetail.id} scrollable>

                        
                        {transfertdetail.map((transfertdetail, index) => (
                            <div className="row" key={transfertdetail.id}>
                            <div className="col-md-3 mb-3">
                                <label className="form-label">Désignation</label>
                                <input type="text" class="form-control"
                                    value={transfertdetail.designation} readOnly
                                />
                            </div>
                            <div className="col-md-2 mb-3">
                                <label className="form-label">Qté transfert</label>
                                <input type="text" class="form-control"
                                    value={transfertdetail.quantite} readOnly
                                />
                            </div>
                            <div className="col-md-3 mb-3">
                                <label className="form-label">Qté entrée en stock</label>
                                <input type="text" class="form-control"
                                    value={transfertdetail.qteligne} readOnly
                                />
                            </div>
                            <div className="col-md-2 mb-3">
                                <label className="form-label">Unité</label>
                                <input type="text" class="form-control"
                                    name="unite"
                                    value={transfertdetail.unite} readOnly
                                />
                            </div>
                        </div>
                        ))}
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="danger" onClick={() => setShowModaltransfert(false)}>
                            <i className="icofont-close"></i> Fermer
                        </Button>
                    </Modal.Footer>
                </Modal>
            </div>
        </LayoutFastfood2>
    );
};

export default Transfert;
