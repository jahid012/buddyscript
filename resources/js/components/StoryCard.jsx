import React from 'react';
import { asset } from '../lib/asset';

export default function StoryCard({ name, image, colClass = 'col-xl-3 col-lg-3 col-md-4 col-sm-4' }) {
    return (
        <div className={colClass}>
            <div className="_feed_inner_public_story _b_radious6">
                <div className="_feed_inner_public_story_image">
                    <img src={image} alt="Image" className="_public_story_img" />
                    <div className="_feed_inner_pulic_story_txt">
                        <p className="_feed_inner_pulic_story_para">{name}</p>
                    </div>
                    <div className="_feed_inner_public_mini">
                        <img src={asset('/assets/images/mini_pic.png')} alt="Image" className="_public_mini_img" />
                    </div>
                </div>
            </div>
        </div>
    );
}
