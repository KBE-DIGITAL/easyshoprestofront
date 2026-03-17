import BreadCrumb from '@/components/BreadCrumb';
import CardTitle from '@/components/CardTitle';
import Input from '@/components/Input';
import { AuthContext } from '@/context/authContext';
import axios from 'axios';
import { useRouter } from 'next/router';
import React, { useContext, useEffect, useState } from 'react'
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Modal, Button } from "react-bootstrap";
import { StaticIP } from '@/config/staticip';
import LayoutFastfood from '@/components/LayoutFastfood';
import LayoutFastfood2 from '@/components/LayoutFastfood2';
import Link from 'next/link';

const Modifieremplacement = () => {

    const router = useRouter();

    const { id } = router.query;

    //Pour la liste des emplacements
    const [emplacements, setemplacements] = useState([]);
    const [error, setError] = useState(null);
    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1); 

    // Récupération des emplacements avec pagination
    const fetchemplacements = async (page = 1) => {
        setLoading(true);
        try {
            const response = await axios.get(`${StaticIP}api/emplacement/liste?page=${page}&limit=5`);
            if (response.data.Status) {
                setemplacements(response.data.Result);
                setTotalPages(response.data.Pagination.totalPages);
                setCurrentPage(response.data.Pagination.currentPage);
            } else {
                setError("Erreur lors de la récupération des emplacements");
            }
        } catch (err) {
            setError("Une erreur est survenue lors de la récupération des emplacements");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchemplacements(currentPage);
    }, [currentPage]);

    const goToPage = (page) => {
        if (page > 0 && page <= totalPages) {
            setCurrentPage(page);
        }
    };
    //FIN LISTE

    //POUR LA SUPPRESSION
    const [showModal, setShowModal] = useState(false);
    const [selectedemplacement, setselectedemplacement] = useState(null);
    const handleDelete = async () => {
        if (!selectedemplacement) return;
        try {
            const response = await axios.delete(`${StaticIP}api/emplacement/supprimer/${selectedemplacement.id}`);
            if (response.data.Status) {
                setemplacements(emplacements.filter((dep) => dep.id !== selectedemplacement.id));
                setShowModal(false);
                toast.success("emplacement supprimée avec succès !");
            } else {
                alert("Erreur : " + response.data.message);
            }
        } catch (err) {
            console.error("Erreur lors de la suppression :", err);
            alert("Une erreur est survenue lors de la suppression."); 
        }
    };
    //FIN SUPPRESSION

    const { currentUser } = useContext(AuthContext)
    const [userid, setuserId] = useState(null)
    const [loading, setLoading] = useState(false);

    //DONNEES DE MODIFICATION DUN CATEGORIE
        const [detailemplacement, setddetailemplacement] = useState([])
        
            const fetchdetailemplacement = async (e) => {
                setLoading(true);
                if (!id) return;
                try {
                    const response = await axios.get(`${StaticIP}api/emplacement/detail/${id}`);
                    if (response.data.Status) {
                        setddetailemplacement(response.data.Result);
                    } else {
                        setError("Erreur lors de la récupération des categories");
                    }
                } catch (err) {
                    setError("Une erreur est survenue lors des categories");
                    console.error(err);
                } finally {
                    setLoading(false);
                }
            };
            useEffect(() => {
                fetchdetailemplacement();
            }, [id]);
            useEffect(() => {
            if (detailemplacement && Object.keys(detailemplacement).length > 0) {
                setDataemplacement({
                    nom: detailemplacement.nom || "",
                    userid: currentUser?.id || null,
                });
            }
        }, [detailemplacement]);
    //FIN DONNEE MODIF CATEGORIE

    const [dataemplacement, setDataemplacement] = useState({
        nom: detailemplacement.nom ,
        userid: null,
    })

    // Utilisez useEffect pour définir l'ID utilisateur une seule fois
    useEffect(() => {
        if (currentUser) {
            setuserId(currentUser.id);
            setDataemplacement((prev) => ({ ...prev, userid: currentUser.id }));
        }
    }, [currentUser]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('userid', dataemplacement.userid);
        formData.append('nom', dataemplacement.nom);
        /*for (let [key, value] of formData.entries()) {
            console.log(key, value);
        }*/
        //if (logo_Boutique) formData.append('logo_Boutique', logo_Boutique);

        setLoading(true);
        try {
            const response = await axios.put(`${StaticIP}api/emplacement/modifier/${id}`, formData);
            console.log('la réggg :', response.data)
            if (response.data.Status) {
                toast.success('Emplacement crée avec succès !');
                fetchemplacements();
            } else {
                toast.error(response.data.Error);
                setLoading(false);
            }
        } catch (err) {
            setLoading(false);
            console.log(err)
            if (err.response && err.response.data) {
                // Si l'erreur est liée à un type de fichier non supporté
                toast.error(err.response.data.message || 'Erreur lors de la création de la emplacement');
            } else {
                console.log(err)
                toast.error('Une erreur est survenue');
            }
        }
    };
    return (
        <LayoutFastfood2>
            <BreadCrumb titre="emplacements" />
            <div className="row g-3 mb-3">
                <div className="col-xl-4 col-lg-4">
                    <div className="sticky-lg-top">
                        <div className="card mb-3">
                            <CardTitle title="Nouveau" />
                            <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <div className="row g-3 align-items-center">
                                    <div className="col-md-12">
                                        <label className="form-label">Nom de l&apos;emplacement<font color="red">*</font></label>
                                        <input type="text" class="form-control"
                                            name="nom"
                                            onChange={(e) => setDataemplacement({ ...dataemplacement, nom: e.target.value })}
                                            value={dataemplacement.nom}
                                        />
                                    </div>
                                    
                                    <div className="col-md-12">
                                        <button type="submit" className="btn btn-success btn-sm mt-2" disabled={loading}>
                                            <i className='icofont-save'></i> {loading ? 'Enregistrement en cours...' : 'Enregistrer'}
                                        </button>
                                    </div>
                                </div>
                                </form>
                            </div>
                        </div>
                    </div>
                    <ToastContainer />
                </div>

                <div class="col-xl-8 col-lg-8">
                    <div class="card">
                    <CardTitle title="Liste" />
                        <div class="card-body">
                                        {emplacements.length === 0 ? (
                                                <p>Aucun emplacement trouvé.</p>
                                            ) : (
                                                <>
                                            <table id="myDataTable" class="table table-hover align-middle mb-0" style={{ width: '100%' }}>
                                                <thead>
                                                    <tr>
                                                        <th>N°</th>
                                                        <th>Nom</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                {emplacements.map((emplacement, index) => (
                                                    <tr key={emplacement.id}>
                                                        <td>{index +1}</td>
                                                        <td>{emplacement.nom}</td>
                                                        <td>
                                                            <Link href={`/fastfood/Modifieremplacement/${emplacement.id}`}
                                                                className="btn btn-outline-info btn-sm"> <i className='icofont-edit'></i>
                                                            </Link>
                                                            <button className="btn btn-outline-danger btn-sm"
                                                                title="Supprimer"
                                                                onClick={() => {
                                                                    setselectedemplacement(emplacement);
                                                                    setShowModal(true);
                                                                }}>
                                                                <i className='icofont-trash'></i>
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
                                            {/* Modal de confirmation */}
                                            <Modal show={showModal} onHide={() => setShowModal(false)}>
                                                <Modal.Header closeButton>
                                                    <Modal.Title>Confirmation</Modal.Title>
                                                </Modal.Header>
                                                <Modal.Body>
                                                    Êtes-vous sûr de vouloir supprimer l'emplacement : <strong>{selectedemplacement?.nom}</strong> ?
                                                </Modal.Body>
                                                <Modal.Footer>
                                                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                                                        Annuler
                                                    </Button>
                                                    <Button variant="danger" onClick={handleDelete}>
                                                        Confirmer
                                                    </Button>
                                                </Modal.Footer>
                                            </Modal>
                                </div>

                    </div>
                </div>
                
            </div>
        </LayoutFastfood2>
    )
}

export default Modifieremplacement