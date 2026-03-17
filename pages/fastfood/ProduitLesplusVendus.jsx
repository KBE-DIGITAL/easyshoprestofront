import BreadCrumb from '@/components/BreadCrumb';
import CardTitle from '@/components/CardTitle';
import LayoutFastfood from '@/components/LayoutFastfood';
import LayoutFastfood2 from '@/components/LayoutFastfood2';
import { StaticIP } from '@/config/staticip';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const ProduitLesplusVendus = () => {
    const [items, setItems] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);

    const [dates, setDates] = useState({
        debut: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        fin: new Date().toISOString().split('T')[0]
    });

    // Nouveaux états pour les totaux
    const [totals, setTotals] = useState({ ca: 0, benef: 0 });

    const fetchStats = async (page = 1) => {
        setLoading(true);
        try {
            const response = await axios.get(`${StaticIP}api/produit/top-vendus`, {
                params: { 
                    datedebut: dates.debut, 
                    datefin: dates.fin,
                    page: page,
                    limit: 20
                }
            });
            // Sécurité : on vérifie que la structure attendue existe
            if (response.data && response.data.items) {
                setItems(response.data.items);
                setTotalPages(response.data.totalPages || 1);
                setCurrentPage(response.data.currentPage || 1);
                // Mise à jour des totaux globaux
                setTotals({ 
                    ca: response.data.totalCA, 
                    benef: response.data.totalBenef 
                });
            }
        } catch (error) {
            console.error(error);
            toast.error("Erreur de chargement");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats(1);
    }, []);

    // CORRECTION : Définition de la fonction manquante
    const goToPage = (page) => {
        if (page >= 1 && page <= totalPages) {
            fetchStats(page);
        }
    };

    const handleFilter = (e) => {
        e.preventDefault();
        fetchStats(1);
    };

    return (
        <LayoutFastfood2>
            <BreadCrumb titre="Top des ventes" />
            <div className="row g-3 mb-3">
                <div className="col-xl-10 offset-xl-1 col-lg-12">
                    <div className="card">
                        <div className="card-header py-3">
                            <form onSubmit={handleFilter} className="row g-2 align-items-center">
                                <div className="col-md-4">
                                    <h6 className="mb-0 fw-bold"><i className="icofont-chart-bar-graph"></i> Statistiques par période</h6>
                                </div>
                                <div className="col-md-3">
                                    <input type="date" className="form-control form-control-sm" value={dates.debut} onChange={(e) => setDates({...dates, debut: e.target.value})} />
                                </div>
                                <div className="col-md-3">
                                    <input type="date" className="form-control form-control-sm" value={dates.fin} onChange={(e) => setDates({...dates, fin: e.target.value})} />
                                </div>
                                <div className="col-md-2">
                                    <button type="submit" className="btn btn-primary btn-sm w-100">Filtrer</button>
                                </div>
                            </form>
                        </div>
                        
                        <div className="card-body">
                            {loading ? (
                                <div className="text-center py-5">
                                    <div className="spinner-border text-primary" role="status"></div>
                                    <p className="mt-2">Chargement des données...</p>
                                </div>
                            ) : items.length === 0 ? (
                                <p className="text-center py-5">Aucun produit vendu sur cette période.</p>
                            ) : (
                                <>
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <td className='fw-bold'>Produit</td>
                                                <td className="text-center fw-bold">Vendu</td>
                                                <td className="text-end fw-bold">CA d'affaire</td>
                                                <td className="text-end pe-3 fw-bold">Bénéfice</td>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {items.map((item, index) => {
                                                // Sécurité pour l'accès aux données calculées (SUM)
                                                const totalVendu = item.total_vendu || item.dataValues?.total_vendu || 0;
                                                const ca = item.chiffre_affaires || item.dataValues?.chiffre_affaires || 0;
                                                const benef = item.total_benefice || item.dataValues?.total_benefice || 0;

                                                return (
                                                    <tr key={index}>
                                                        <td>
                                                            <div className="">{item.produit?.designation || 'Produit inconnu'} : <small className="text-muted">{parseInt(item.produit?.prix).toLocaleString()} F</small></div>
                                                        </td>
                                                        <td className="text-center">
                                                            <span className="badge bg-primary">{totalVendu}</span>
                                                        </td>
                                                        <td className="text-end">{Number(ca).toLocaleString()} F</td>
                                                        <td className="text-end pe-3 fw-bold">
                                                            {Number(benef).toLocaleString()} F
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>

                                        <tfoot>
                                        <tr>
                                                <th></th>
                                                <th className="text-right">Totaux</th>
                                                <th className="text-end">Chiffre d'affaire total</th>
                                                <th className="text-end pe-3 text-success">Bénéfice total réalisé</th>
                                            </tr>
                                            <tr>
                                                <th></th>
                                                <th className="text-right"></th>
                                                <th className="text-end">{Number(totals.ca).toLocaleString()}</th>
                                                <th className="text-end pe-3 text-success">{Number(totals.benef).toLocaleString()}</th>
                                            </tr>
                                        </tfoot>

                                    </table>

                                    {/* PAGINATION */}
                                    <div className="d-flex justify-content-center align-items-center mt-4">
                                        <button
                                            onClick={() => goToPage(currentPage - 1)}
                                            disabled={currentPage === 1}
                                            className="btn btn-outline-info btn-sm me-3"
                                        >
                                            &laquo; Précédent
                                        </button>
                                        <span className="fw-bold">Page {currentPage} / {totalPages}</span>
                                        <button
                                            onClick={() => goToPage(currentPage + 1)}
                                            disabled={currentPage === totalPages}
                                            className="btn btn-outline-info btn-sm ms-3"
                                        >
                                            Suivant &raquo;
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </LayoutFastfood2>
    );
};

export default ProduitLesplusVendus;