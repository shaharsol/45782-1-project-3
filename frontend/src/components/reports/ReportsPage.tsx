import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import reportsService from '../../services/reports';
import { Vacation } from '../../models/Vacation';
import { isAdmin } from '../../utils/auth';
import './ReportsPage.css';

export default function ReportsPage() {
    const navigate = useNavigate();
    const [vacations, setVacations] = useState<Vacation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAdmin()) {
            navigate('/vacations');
            return;
        }
        fetchReport();
    }, [navigate]);

    const fetchReport = async () => {
        try {
            setLoading(true);
            const data = await reportsService.getVacationsReport();
            setVacations(data);
        } catch (err) {
            // Error handled by setting loading state
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadCSV = async () => {
        try {
            await reportsService.downloadCSV();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Error downloading CSV');
        }
    };

    if (loading) {
        return <div className="loading">Loading report...</div>;
    }

    const totalFollowers = vacations.reduce((sum, v) => sum + (v.followersCount || 0), 0);

    return (
        <div className="reports-page">
            <div className="page-header">
                <h2>📊 Vacations Report</h2>
                <button className="download-csv-btn" onClick={handleDownloadCSV}>
                    📥 Download CSV
                </button>
            </div>

            <div className="stats-summary">
                <div className="stat-card">
                    <div className="stat-icon">🏖️</div>
                    <div className="stat-content">
                        <div className="stat-value">{vacations.length}</div>
                        <div className="stat-label">Total Vacations</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">❤️</div>
                    <div className="stat-content">
                        <div className="stat-value">{totalFollowers}</div>
                        <div className="stat-label">Total Followers</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">📈</div>
                    <div className="stat-content">
                        <div className="stat-value">
                            {vacations.length > 0 ? (totalFollowers / vacations.length).toFixed(1) : 0}
                        </div>
                        <div className="stat-label">Avg Followers</div>
                    </div>
                </div>
            </div>

            <div className="chart-container">
                <h3>Followers per Vacation</h3>
                <div className="bar-chart">
                    {vacations
                        .sort((a, b) => (b.followersCount || 0) - (a.followersCount || 0))
                        .map(vacation => {
                            const maxFollowers = Math.max(...vacations.map(v => v.followersCount || 0));
                            const percentage = maxFollowers > 0 ? ((vacation.followersCount || 0) / maxFollowers) * 100 : 0;
                            
                            return (
                                <div key={vacation.id} className="bar-item">
                                    <div className="bar-label">
                                        <span className="destination">{vacation.destination}</span>
                                        <span className="followers-count">{vacation.followersCount || 0} followers</span>
                                    </div>
                                    <div className="bar-container">
                                        <div 
                                            className="bar-fill" 
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                </div>
            </div>

            <div className="report-table">
                <h3>Detailed Report</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Destination</th>
                            <th>Description</th>
                            <th>Dates</th>
                            <th>Price</th>
                            <th>Followers</th>
                        </tr>
                    </thead>
                    <tbody>
                        {vacations.map(vacation => (
                            <tr key={vacation.id}>
                                <td><strong>{vacation.destination}</strong></td>
                                <td className="description-cell">{vacation.description.substring(0, 80)}...</td>
                                <td>
                                    {new Date(vacation.startDate).toLocaleDateString()} - {new Date(vacation.endDate).toLocaleDateString()}
                                </td>
                                <td className="price-cell">${vacation.price.toLocaleString()}</td>
                                <td className="followers-cell">{vacation.followersCount || 0}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

