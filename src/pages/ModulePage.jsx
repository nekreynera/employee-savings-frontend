
export default function ModulePage({ title, description, icon }) {
    return (
        <>
            <div className="mb-4">
                <h4 className="page-title">{title}</h4>
                <p className="page-subtitle">{description}</p>
            </div>

            <div className="content-card text-center py-5">
                <div
                    className="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                        width: 75,
                        height: 75,
                        background: "#e6f1ed",
                        color: "#005F4B",
                        fontSize: 28,
                    }}
                >
                    <i className={icon}></i>
                </div>

                <h5 className="fw-bold">{title}</h5>

                <p className="text-muted mb-0">
                    This module is ready for development.
                </p>
            </div>
        </>
    );
}
