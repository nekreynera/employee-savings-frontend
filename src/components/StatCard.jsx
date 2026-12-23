export default function StatCard({
    title,
    value,
    icon,
    color,
    description,
    loading = false,
}) {
    return (
        <div className="stat-card h-100">
            <div className="d-flex justify-content-between align-items-start">
                <div>
                    <p className="stat-title mb-2">{title}</p>

                    {loading ? (
                        <div className="placeholder-glow mb-2">
                            <span className="placeholder col-8 rounded"
                                style={{ height: "30px" }}>
                            </span>
                        </div>
                    ) : (
                        <h4 className="stat-value mb-2">{value}</h4>
                    )}

                    <small className="stat-description">
                        {description}
                    </small>
                </div>

                <div
                    className="stat-icon"
                    style={{ backgroundColor: `${color}18`, color }}
                >
                    <i className={icon}></i>
                </div>
            </div>
        </div>
    );
}