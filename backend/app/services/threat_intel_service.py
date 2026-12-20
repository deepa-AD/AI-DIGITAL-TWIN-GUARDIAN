from typing import Dict, Any
import hashlib

class ThreatIntelService:
    """
    Threat Intelligence Engine to query external profile databases, 
    check source reputation, and match media hashes against known fake profiles.
    """

    @staticmethod
    def match_known_fake_profiles(media_bytes: bytes) -> Dict[str, Any]:
        """Check image hash against standard known malicious repositories."""
        sha256 = hashlib.sha256(media_bytes).hexdigest()
        
        # Simulated database matching
        # Simple determinism for demonstration
        char_sum = sum(ord(c) for c in sha256[:6])
        matched = char_sum % 11 == 0
        
        if matched:
            return {
                "matched": True,
                "profile_id": f"TI-FAKE-{sha256[:8].upper()}",
                "source_platforms": ["Facebook", "LinkedIn"],
                "reported_dates": ["2026-04-12", "2026-06-01"],
                "reasons": ["Syndicated romance scam profile", "Catfishing network avatar"]
            }
        
        return {
            "matched": False,
            "profile_id": None,
            "source_platforms": [],
            "reported_dates": [],
            "reasons": []
        }

    @staticmethod
    def check_source_reputation(domain: str) -> Dict[str, Any]:
        """Verify reputation of the reporting domain or platform source."""
        domain_lower = domain.lower().strip()
        
        suspicious_keywords = ["deepfakes", "fakeface", "ncii-share", "leaked", "forum", "leak"]
        is_suspicious = any(kw in domain_lower for kw in suspicious_keywords)
        
        if is_suspicious:
            return {
                "reputation": "MALICIOUS",
                "score": 0.90,
                "flags": ["Source domain hosts unconsented media", "Associated with fake profiles networks"]
            }
            
        return {
            "reputation": "NEUTRAL",
            "score": 0.10,
            "flags": []
        }
