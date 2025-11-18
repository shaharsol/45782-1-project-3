import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import vacationsService from '../../services/vacations';
import { Vacation } from '../../models/Vacation';
import { isAuthenticated } from '../../utils/auth';
import socketService, { SocketEvents } from '../../services/socket';
import './VacationsPage.css';

export default function VacationsPage() {
    const navigate = useNavigate();
    const [vacations, setVacations] = useState<Vacation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isAuthenticated()) {
            navigate('/login');
            return;
        }
        fetchVacations();

        // Connect to Socket.IO for real-time updates
        socketService.connect();

        // Listen for real-time like updates
        const handleLikeUpdate = (data: { vacationId: number; followersCount: number; action: string }) => {
            // Update the specific vacation's follower count
            setVacations(prevVacations => 
                prevVacations.map(vacation => 
                    vacation.id === data.vacationId
                        ? { ...vacation, followersCount: data.followersCount }
                        : vacation
                )
            );
        };

        socketService.on(SocketEvents.VACATION_LIKE_UPDATE, handleLikeUpdate);

        // Cleanup on unmount
        return () => {
            socketService.off(SocketEvents.VACATION_LIKE_UPDATE, handleLikeUpdate);
            socketService.disconnect();
        };
    }, [navigate]);

    const fetchVacations = async () => {
        try {
            setLoading(true);
            const data = await vacationsService.getAll();
            setVacations(data);
        } catch (err) {
            setError('Error loading vacations');
        } finally {
            setLoading(false);
        }
    };

    const handleFollow = async (vacationId: number) => {
        try {
            await vacationsService.follow(vacationId);
            await fetchVacations();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Error following vacation');
        }
    };

    const handleUnfollow = async (vacationId: number) => {
        try {
            await vacationsService.unfollow(vacationId);
            await fetchVacations();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Error unfollowing vacation');
        }
    };

    if (loading) {
        return <div className="loading">Loading vacations...</div>;
    }

    if (error) {
        return <div className="error">{error}</div>;
    }

    return (
        <div className="vacations-page">
            <h2>🌴 Available Vacations</h2>
            
            {vacations.length === 0 ? (
                <div className="no-vacations">No vacations available at the moment.</div>
            ) : (
                <div className="vacations-grid">
                    {vacations.map(vacation => {
                        // High-quality city images (mix of Wikimedia Commons and carefully selected Picsum seeds)
                        const getImageUrl = (destination: string): string => {
                            const imageMap: { [key: string]: string } = {
                                'Paris, France': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/La_Tour_Eiffel_vue_de_la_Tour_Saint-Jacques%2C_Paris_ao%C3%BBt_2014_%282%29.jpg/400px-La_Tour_Eiffel_vue_de_la_Tour_Saint-Jacques%2C_Paris_ao%C3%BBt_2014_%282%29.jpg',
                                'Tokyo, Japan': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Skyscrapers_of_Shinjuku_2009_January.jpg/400px-Skyscrapers_of_Shinjuku_2009_January.jpg',
                                'New York, USA': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/View_of_Empire_State_Building_from_Rockefeller_Center_New_York_City_dllu_%28cropped%29.jpg/400px-View_of_Empire_State_Building_from_Rockefeller_Center_New_York_City_dllu_%28cropped%29.jpg',
                                'Rome, Italy': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Colosseum_in_Rome%2C_Italy_-_April_2007.jpg/400px-Colosseum_in_Rome%2C_Italy_-_April_2007.jpg',
                                'Bali, Indonesia': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=300&fit=crop',
                                'London, England': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Clock_Tower_-_Palace_of_Westminster%2C_London_-_May_2007.jpg/400px-Clock_Tower_-_Palace_of_Westminster%2C_London_-_May_2007.jpg',
                                'Dubai, UAE': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&h=300&fit=crop',
                                'Barcelona, Spain': 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=400&h=300&fit=crop',
                                'Amsterdam, Netherlands': 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=400&h=300&fit=crop',
                                'Prague, Czech Republic': 'https://images.unsplash.com/photo-1541849546-216549ae216d?w=400&h=300&fit=crop',
                                'Sydney, Australia': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Sydney_Opera_House_and_Harbour_Bridge_Dusk_%282%29_2019-06-21.jpg/400px-Sydney_Opera_House_and_Harbour_Bridge_Dusk_%282%29_2019-06-21.jpg',
                                'Santorini, Greece': 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400&h=300&fit=crop'
                            };
                            return imageMap[destination] || `https://picsum.photos/seed/${vacation.id}/400/300`;
                        };

                        const imageUrl = vacation.imageFileName 
                            ? `http://localhost:4566/vacation-images/${vacation.imageFileName}` 
                            : getImageUrl(vacation.destination);
                        
                        return (
                            <div key={vacation.id} className="vacation-card">
                                <div className="vacation-image">
                                    <img src={imageUrl} alt={vacation.destination} />
                                </div>
                                
                                <div className="vacation-content">
                                    <h3>{vacation.destination}</h3>
                                    <p className="description">{vacation.description}</p>
                                    
                                    <div className="vacation-details">
                                        <div className="detail">
                                            <span className="icon">📅</span>
                                            <span>{new Date(vacation.startDate).toLocaleDateString()} - {new Date(vacation.endDate).toLocaleDateString()}</span>
                                        </div>
                                        <div className="detail price">
                                            <span className="icon">💰</span>
                                            <span>${vacation.price.toLocaleString()}</span>
                                        </div>
                                    </div>

                                    <div className="vacation-actions">
                                        <button 
                                            className={`like-btn ${vacation.isFollowing ? 'liked' : ''}`}
                                            onClick={() => vacation.isFollowing ? handleUnfollow(vacation.id) : handleFollow(vacation.id)}
                                        >
                                            <span className="heart-icon">
                                                {vacation.isFollowing ? '❤️' : '🤍'}
                                            </span>
                                            <span className="like-count">{vacation.followersCount || 0}</span>
                                            <span className="like-text">
                                                {vacation.isFollowing ? 'Liked' : 'Like'}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

