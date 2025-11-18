import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import vacationsService from '../../services/vacations';
import { Vacation, VacationDraft } from '../../models/Vacation';
import { isAdmin } from '../../utils/auth';
import './ManageVacations.css';

export default function ManageVacations() {
    const navigate = useNavigate();
    const [vacations, setVacations] = useState<Vacation[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingVacation, setEditingVacation] = useState<Vacation | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [formData, setFormData] = useState<VacationDraft>({
        destination: '',
        description: '',
        startDate: '',
        endDate: '',
        price: 0,
        imageFileName: ''
    });

    // Get today's date in YYYY-MM-DD format for date validation
    const getTodayDate = () => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    };

    useEffect(() => {
        if (!isAdmin()) {
            navigate('/vacations');
            return;
        }
        fetchVacations();
    }, [navigate]);

    const fetchVacations = async () => {
        try {
            setLoading(true);
            const data = await vacationsService.getAll();
            setVacations(data);
        } catch (err) {
            // Error handled by setting loading state
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'price' ? parseFloat(value) : value
        }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            alert('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
            return;
        }

        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            alert('Image size must be less than 5MB');
            return;
        }

        setSelectedFile(file);

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);

        // Update form data with filename
        setFormData(prev => ({
            ...prev,
            imageFileName: file.name
        }));
    };

    const handleRemoveImage = () => {
        setSelectedFile(null);
        setImagePreview(null);
        setFormData(prev => ({
            ...prev,
            imageFileName: ''
        }));
        // Reset file input
        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingVacation) {
                await vacationsService.update(editingVacation.id, formData, selectedFile || undefined);
            } else {
                await vacationsService.create(formData, selectedFile || undefined);
            }
            setShowForm(false);
            setEditingVacation(null);
            resetForm();
            await fetchVacations();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Error saving vacation');
        }
    };

    const handleEdit = (vacation: Vacation) => {
        setEditingVacation(vacation);
        setFormData({
            destination: vacation.destination,
            description: vacation.description,
            startDate: vacation.startDate,
            endDate: vacation.endDate,
            price: vacation.price,
            imageFileName: vacation.imageFileName || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this vacation?')) return;

        try {
            await vacationsService.delete(id);
            await fetchVacations();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Error deleting vacation');
        }
    };

    const resetForm = () => {
        setFormData({
            destination: '',
            description: '',
            startDate: '',
            endDate: '',
            price: 0,
            imageFileName: ''
        });
        setImagePreview(null);
        setSelectedFile(null);
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingVacation(null);
        resetForm();
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="manage-vacations">
            <div className="page-header">
                <h2>🏝️ Manage Vacations</h2>
                {!showForm && (
                    <button className="add-btn" onClick={() => setShowForm(true)}>
                        ➕ Add New Vacation
                    </button>
                )}
            </div>

            {showForm && (
                <div className="vacation-form-container">
                    <h3>{editingVacation ? 'Edit Vacation' : 'Add New Vacation'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Destination</label>
                                <input
                                    type="text"
                                    name="destination"
                                    value={formData.destination}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Price ($)</label>
                                <input
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={4}
                                required
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Start Date</label>
                                <input
                                    type="date"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleChange}
                                    min={!editingVacation ? getTodayDate() : undefined}
                                    required
                                />
                                {!editingVacation && (
                                    <p className="field-hint">Cannot select a date in the past</p>
                                )}
                            </div>

                            <div className="form-group">
                                <label>End Date</label>
                                <input
                                    type="date"
                                    name="endDate"
                                    value={formData.endDate}
                                    onChange={handleChange}
                                    min={formData.startDate}
                                    required
                                />
                                <p className="field-hint">Must be after or equal to start date</p>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Vacation Image (optional)</label>
                            <p className="field-hint">Max 5MB - JPEG, PNG, GIF, or WebP</p>
                            
                            {!imagePreview ? (
                                <div className="file-input-wrapper">
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                                        onChange={handleImageChange}
                                        id="vacation-image"
                                    />
                                    <label htmlFor="vacation-image" className="file-input-label">
                                        📷 Choose Image
                                    </label>
                                </div>
                            ) : (
                                <div className="image-preview-container">
                                    <img src={imagePreview} alt="Preview" className="image-preview" />
                                    <button
                                        type="button"
                                        className="remove-image-btn"
                                        onClick={handleRemoveImage}
                                        title="Remove image"
                                    >
                                        ✕
                                    </button>
                                    <p className="image-filename">{selectedFile?.name}</p>
                                </div>
                            )}
                        </div>

                        <div className="form-actions">
                            <button type="button" onClick={handleCancel} className="cancel-btn">
                                Cancel
                            </button>
                            <button type="submit" className="save-btn">
                                {editingVacation ? 'Update' : 'Create'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="vacations-table">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Destination</th>
                            <th>Description</th>
                            <th>Start Date</th>
                            <th>End Date</th>
                            <th>Price</th>
                            <th>Followers</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {vacations.map(vacation => (
                            <tr key={vacation.id}>
                                <td>{vacation.id}</td>
                                <td><strong>{vacation.destination}</strong></td>
                                <td className="description-cell">{vacation.description.substring(0, 60)}...</td>
                                <td>{new Date(vacation.startDate).toLocaleDateString()}</td>
                                <td>{new Date(vacation.endDate).toLocaleDateString()}</td>
                                <td>${vacation.price.toLocaleString()}</td>
                                <td>{vacation.followersCount || 0}</td>
                                <td className="actions-cell">
                                    <button className="edit-btn" onClick={() => handleEdit(vacation)}>
                                        ✏️ Edit
                                    </button>
                                    <button className="delete-btn" onClick={() => handleDelete(vacation.id)}>
                                        🗑️ Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

