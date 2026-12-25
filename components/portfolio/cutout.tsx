import s from "@/app/drift.module.css";

/**
 * A project photo with its background removed.
 *
 * Normally this is only a placeholder: it reserves the space, and the backdrop
 * paints the photo there inside the scene, so it shares the scene's light, soft
 * focus and grain. If the backdrop is not running (no WebGL, or reduced motion),
 * the image below shows instead, with a plain CSS version of the reveal.
 *
 * The image must have a transparent background and a 6:7 canvas.
 */
export default function Cutout({
    src,
    alt,
    className,
}: {
    src: string;
    alt: string;
    className?: string;
}) {
    return (
        <figure
            data-cutout
            className={`${s.cutout} ${className ?? ""}`}
            style={{ "--cutout": `url("${src}")` } as React.CSSProperties}
        >
            <div className={s.cutoutBody}>
                {/* Plain <img>: the same file is used as a CSS mask for the grain. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={alt} draggable={false} />
                <span className={s.cutoutGrain} aria-hidden />
            </div>
            <span className={s.scan} aria-hidden />
        </figure>
    );
}
