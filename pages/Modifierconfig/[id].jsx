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
import Link from 'next/link';
import LayoutFastfood2 from '@/components/LayoutFastfood2';

const Modifierconfig = () => {

    const router = useRouter();

    const { id } = router.query;

    //Pour la liste des configs
    const [configs, setconfigs] = useState(null);
    const [error, setError] = useState(null);
    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1); 

    // Récupération des configs avec pagination
    const fetchconfigs = async (page = 1) => {
        setLoading(true);
        try {
            const response = await axios.get(`${StaticIP}api/config/liste`);
            if (response.data.Status) {
                setconfigs(response.data.Result);
            } else {
                setError("Erreur lors de la récupération des configs");
            }
        } catch (err) {
            setError("Une erreur est survenue lors de la récupération des configs");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchconfigs(currentPage);
    }, [currentPage]);

    const goToPage = (page) => {
        if (page > 0 && page <= totalPages) {
            setCurrentPage(page);
        }
    };
    //FIN LISTE

    //POUR LA SUPPRESSION
    const [showModal, setShowModal] = useState(false);
    const [selectedconfig, setselectedconfig] = useState(null);
    const handleDelete = async () => {
        if (!selectedconfig) return;
        try {
            const response = await axios.delete(`${StaticIP}api/config/supprimer/${selectedconfig.id}`);
            if (response.data.Status) {
                setconfigs(configs.filter((dep) => dep.id !== selectedconfig.id));
                setShowModal(false);
                toast.success("Config supprimée avec succès !");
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

    //DONNEES DE MODIFICATION DUN config
        const [detailconfig, setddetailconfig] = useState([])
        
            const fetchdetailconfig = async (e) => {
                setLoading(true);
                if (!id) return;
                try {
                    const response = await axios.get(`${StaticIP}api/config/detail/${id}`);
                    if (response.data.Status) {
                        setddetailconfig(response.data.Result);
                    } else {
                        setError("Erreur lors de la récupération des configs");
                    }
                } catch (err) {
                    setError("Une erreur est survenue lors des configs");
                    console.error(err);
                } finally {
                    setLoading(false);
                }
            };
            useEffect(() => {
                fetchdetailconfig();
            }, [id]);
            useEffect(() => {
            if (detailconfig && Object.keys(detailconfig).length > 0) {
                setDataconfig({
                nom_entreprise: detailconfig.nom_entreprise || "",
                activites: detailconfig.activites || "",
                contacts: detailconfig.contacts || "",
                adresse: detailconfig.adresse || "",
                userid: currentUser?.id || null,
                });

                if (detailconfig.logo) {
                setImagePreview(
                    `${IMAGE_URL}parentheseuploads/config/${detailconfig.logo}`
                );
                }
            }
            }, [detailconfig]);

    //FIN DONNEE MODIF config

    const [file, setFile] = useState(null);        // nouvelle image
    const [imagePreview, setImagePreview] = useState(null); // aperçu

    const [dataconfig, setDataconfig] = useState({
        nom_entreprise: detailconfig.nom_entreprise,
        activites: detailconfig.activites,
        contacts: detailconfig.contacts,
        adresse: detailconfig.adresse,
        userid: null,
    })

    // Utilisez useEffect pour définir l'ID utilisateur une seule fois
    useEffect(() => {
        if (currentUser) {
            setuserId(currentUser.id);
            setDataconfig((prev) => ({ ...prev, userid: currentUser.id }));
        }
    }, [currentUser]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('nom_entreprise', dataconfig.nom_entreprise);
        formData.append('contacts', dataconfig.contacts);
        formData.append('adresse', dataconfig.adresse);
        formData.append('activites', dataconfig.activites);
        if (file) {
            formData.append("logo", file);
        }


        setLoading(true);
        try {
            const response = await axios.put(`${StaticIP}api/config/modifier/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
            console.log('la réggg :', response.data)
            if (response.data.Status) {
                toast.success('Info modifiée avec succès !');
                router.push('/Config');
            } else {
                toast.error(response.data.Error);
                setLoading(false);
            }
        } catch (err) {
            setLoading(false);
            console.log(err)
            if (err.response && err.response.data) {
                // Si l'erreur est liée à un type de fichier non supporté
                toast.error(err.response.data.message || 'Erreur lors de la création de la config');
            } else {
                console.log(err)
                toast.error('Une erreur est survenue');
            }
        }
    };
    return (
        <LayoutFastfood2>
            <BreadCrumb titre="configuration" />
            <div className="row g-3 mb-3">
                <div className="col-xl-4 col-lg-4">
                    <div className="sticky-lg-top">
                        <div className="card mb-3">
                            <CardTitle title="Nouveau" />
                            <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <div className="row g-3 align-items-center">
                                    <div className="col-md-12">
                                        <label className="form-label">Nom entreprise</label>
                                        <input type="text" class="form-control"
                                            name="nom_entreprise" 
                                            onChange={(e) => setDataconfig({ ...dataconfig, nom_entreprise: e.target.value })}
                                            value={dataconfig.nom_entreprise}
                                        />
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label">Activités</label>
                                        <input type="text" class="form-control"
                                            name="activites" 
                                            onChange={(e) => setDataconfig({ ...dataconfig, activites: e.target.value })}
                                            value={dataconfig.activites}
                                        />
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label">Contacts</label>
                                        <input type="text" class="form-control"
                                            name="contacts" 
                                            onChange={(e) => setDataconfig({ ...dataconfig, contacts: e.target.value })}
                                            value={dataconfig.contacts}
                                        />
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label">Adresse</label>
                                        <input type="text" class="form-control"
                                            name="adresse" 
                                            onChange={(e) => setDataconfig({ ...dataconfig, adresse: e.target.value })}
                                            value={dataconfig.adresse}
                                        />
                                    </div>
                                    <div className="col-md-12">
                                    <label className="form-label">Logo</label>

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
                    <CardTitle title="Infos sur l'entreprise" />
                        <div class="card-body">
                                        {!configs ? (
                                                <p>Aucune info trouvée.</p>
                                            ) : (
                                                <>
                                            <table id="myDataTable" class="table table-hover align-middle mb-0" style={{ width:'100%'}}>
                                                <thead>
                                                    <tr>
                                                        <th>Nom entreprise</th>
                                                        <th>Activités</th>
                                                        <th>Contacts</th>
                                                        <th>Adresse</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                
                                                    <tr>
                                                        <td>{configs.nom_entreprise}</td>
                                                        <td>{configs.activites}</td>
                                                        <td>{configs.contacts}</td>
                                                        <td>{configs.adresse}</td>
                                                        <td>
                                                            <Link href={`/Modifierconfig/${configs.id}`}
                                                                className="btn btn-outline-info btn-sm"> <i className='icofont-edit'></i> Modifier
                                                            </Link>
                                                            <button className="btn btn-outline-danger btn-sm" hidden
                                                                title="Supprimer"
                                                                onClick={() => {
                                                                    setselectedconfig(configs);
                                                                    setShowModal(true);
                                                                }}>
                                                                <i className='icofont-trash'></i>
                                                            </button>
                                                            
                                                        </td>
                                                    </tr>
                                                    
                                                </tbody>
                                            </table>
                                            
                                        </>
                                            )}
                                            {/* Modal de confirmation */}
                                            <Modal show={showModal} onHide={() => setShowModal(false)}>
                                                <Modal.Header closeButton>
                                                    <Modal.Title>Confirmation</Modal.Title>
                                                </Modal.Header>
                                                <Modal.Body>
                                                    Êtes-vous sûr de vouloir supprimer la config : <strong>{selectedconfig?.libelle}</strong> ?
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

export default Modifierconfig