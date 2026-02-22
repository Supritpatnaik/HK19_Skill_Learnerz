export default function Loading() {
    return (
        <div className="loading-section">
            <div className="loading-orb">
                <div className="loading-core" />
            </div>
            <p className="loading-text">Generating your learning package...</p>
            <div className="loading-steps">
                <div className="loading-dot" />
                <div className="loading-dot" />
                <div className="loading-dot" />
            </div>
        </div>
    )
}
