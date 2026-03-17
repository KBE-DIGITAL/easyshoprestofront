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
import { IMAGE_URL, StaticIP } from '@/config/staticip';
import LayoutFastfood from '@/components/LayoutFastfood';
import LayoutFastfood2 from '@/components/LayoutFastfood2';

const ModifierCategorie = () => {

    const router = useRouter();

    const { id } = router.query;

    //Pour la liste des categories
    const [categories, setcategories] = useState([]);
    const [error, setError] = useState(null);
    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1); 

    // Récupération des categories avec pagination
    const fetchcategories = async (page = 1) => {
        setLoading(true);
        try {
            const response = await axios.get(`${StaticIP}api/categorie/liste?page=${page}&limit=5`);
            if (response.data.Status) {
                setcategories(response.data.Result);
                setTotalPages(response.data.Pagination.totalPages);
                setCurrentPage(response.data.Pagination.currentPage);
            } else {
                setError("Erreur lors de la récupération des categories");
            }
        } catch (err) {
            setError("Une erreur est survenue lors de la récupération des categories");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchcategories(currentPage);
    }, [currentPage]);

    const goToPage = (page) => {
        if (page > 0 && page <= totalPages) {
            setCurrentPage(page);
        }
    };
    //FIN LISTE

    //POUR LA SUPPRESSION
    const [showModal, setShowModal] = useState(false);
    const [selectedcategorie, setselectedcategorie] = useState(null);
    const handleDelete = async () => {
        if (!selectedcategorie) return;
        try {
            const response = await axios.delete(`${StaticIP}api/categorie/supprimer/${selectedcategorie.id}`);
            if (response.data.Status) {
                setcategories(categories.filter((dep) => dep.id !== selectedcategorie.id));
                setShowModal(false);
                toast.success("categorie supprimée avec succès !");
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
        const [detailcategorie, setddetailcategorie] = useState([])
        
            const fetchdetailcategorie = async (e) => {
                setLoading(true);
                if (!id) return;
                try {
                    const response = await axios.get(`${StaticIP}api/categorie/detail/${id}`);
                    if (response.data.Status) {
                        setddetailcategorie(response.data.Result);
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
                fetchdetailcategorie();
            }, [id]);
            useEffect(() => {
            if (detailcategorie && Object.keys(detailcategorie).length > 0) {
                setDatacategorie({
                libelle: detailcategorie.libelle || "",
                userid: currentUser?.id || null,
                });

                if (detailcategorie.image) {
                setImagePreview(
                    `${IMAGE_URL}parentheseuploads/categories/${detailcategorie.image}`
                );
                }
            }
            }, [detailcategorie]);

    //FIN DONNEE MODIF CATEGORIE

    const [file, setFile] = useState(null);        // nouvelle image
    const [imagePreview, setImagePreview] = useState(null); // aperçu

    const [datacategorie, setDatacategorie] = useState({
        libelle: detailcategorie.libelle,
        userid: null,
    })

    // Utilisez useEffect pour définir l'ID utilisateur une seule fois
    useEffect(() => {
        if (currentUser) {
            setuserId(currentUser.id);
            setDatacategorie((prev) => ({ ...prev, userid: currentUser.id }));
        }
    }, [currentUser]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('userid', datacategorie.userid);
        formData.append('libelle', datacategorie.libelle);
        if (file) {
            formData.append("image", file);
        }


        setLoading(true);
        try {
            const response = await axios.put(`${StaticIP}api/categorie/modifier/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
            console.log('la réggg :', response.data)
            if (response.data.Status) {
                toast.success('Categorie créée avec succès !');
                router.push('/fastfood/Categorie');
            } else {
                toast.error(response.data.Error);
                setLoading(false);
            }
        } catch (err) {
            setLoading(false);
            console.log(err)
            if (err.response && err.response.data) {
                // Si l'erreur est liée à un type de fichier non supporté
                toast.error(err.response.data.message || 'Erreur lors de la création de la categorie');
            } else {
                console.log(err)
                toast.error('Une erreur est survenue');
            }
        }
    };
    return (
        <LayoutFastfood2>
            <BreadCrumb titre="categories" />
            <div className="row g-3 mb-3">
                <div className="col-xl-4 col-lg-4">
                    <div className="sticky-lg-top">
                        <div className="card mb-3">
                            <CardTitle title="Nouveau" />
                            <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <div className="row g-3 align-items-center">
                                    <div className="col-md-12">
                                        <label className="form-label">Libellé de la categorie</label>
                                        <input type="text" class="form-control"
                                            name="libelle" 
                                            onChange={(e) => setDatacategorie({ ...datacategorie, libelle: e.target.value })}
                                            value={datacategorie.libelle}
                                        />
                                    </div>
                                    <div className="col-md-12">
                                    <label className="form-label">Image catégorie</label>

                                    <input
                                        type="file"
                                        className="form-control"
                                        accept="image/*"
                                        onChange={(e) => {
                                        const selectedFile = e.target.files[0];
                                        setFile(selectedFile);

                                        if (selectedFile) {
                                            setImagePreview(URL.createObjectURL(selectedFile));
                                        }
                                        }}
                                    />

                                    {imagePreview && (
                                        <img
                                        src={imagePreview}
                                        alt="Aperçu"
                                        className="img-thumbnail mt-2"
                                        style={{ maxHeight: 120 }}
                                        />
                                    )}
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
                                        {categories.length === 0 ? (
                                                <p>Aucune catégorie trouvée.</p>
                                            ) : (
                                                <>
                                            <table id="myDataTable" class="table table-hover align-middle mb-0" style={{ width:'100%'}}>
                                                <thead>
                                                    <tr>
                                                        <th>N°</th>
                                                        <th>Libellé categorie</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                {categories.map((categorie, index) => (
                                                    <tr key={categorie.id}>
                                                        <td>{index +1}</td>
                                                        <td>{categorie.libelle}</td>
                                                        <td>
                                                            <button className="btn btn-outline-info btn-sm">
                                                                <i className='icofont-edit'></i>
                                                            </button>
                                                            <button className="btn btn-outline-danger btn-sm"
                                                                title="Supprimer"
                                                                onClick={() => {
                                                                    setselectedcategorie(categorie);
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
                                                    Êtes-vous sûr de vouloir supprimer la categorie : <strong>{selectedcategorie?.libelle}</strong> ?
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

export default ModifierCategorie