import {
  IonPage,
  IonTitle,
  IonToolbar,
  IonContent,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonAvatar
} from '@ionic/react';
import React, { useState, useEffect } from 'react';
import './Tab3.css';

const Tab3: React.FC = () => {
  const [dataset, setDataset] = useState<any[]>([]);
  const [imageMap, setImageMap] = useState<{ [id: number]: string }>({});

  const dataURL =
    'https://dev-my-sql-test-site.pantheonsite.io/wp-json/wp/v2/provider';
  const mediaURL =
    'https://dev-my-sql-test-site.pantheonsite.io/wp-json/wp/v2/media';

  useEffect(() => {
    fetch(dataURL)
      .then(response => response.json())
      .then(async data => {
        setDataset(data);

        // 1️⃣ Collect unique image IDs from ACF
        const imageIds = Array.from(
          new Set(
            data
              .map((item: any) => item.acf?.provider_image)
              .filter((id: any) => typeof id === 'number')
          )
        );

        console.log('Provider image IDs:', imageIds);

        if (imageIds.length === 0) return;

        // 2️⃣ Fetch all images in one request
        const params = imageIds.map(id => `include[]=${id}`).join('&');
        const mediaResp = await fetch(`${mediaURL}?${params}`);
        const mediaData = await mediaResp.json();

        // 3️⃣ Build ID → URL map
        const map: { [id: number]: string } = {};
        mediaData.forEach((img: any) => {
          map[img.id] = img.source_url;
        });

        setImageMap(map);
      })
      .catch(error => console.error('Error fetching data:', error));
  }, []);

  return (
    <IonPage>
      <IonToolbar>
        <IonTitle>
          <h1>Our Providers</h1>
        </IonTitle>
      </IonToolbar>

      <IonContent>
        {dataset.map((item, index) => (
          <IonCard key={index}>
            <IonCardHeader>
              <IonAvatar>
                <img
                  alt={item.acf?.provider_name || 'Provider Avatar'}
                  src={
                    imageMap[item.acf?.provider_image] ||
                    'https://ionicframework.com/docs/img/demos/avatar.svg'
                  }
                  onError={e => {
                    e.currentTarget.src =
                      'https://ionicframework.com/docs/img/demos/avatar.svg';
                  }}
                />
              </IonAvatar>

              <IonCardTitle>
                {item.acf?.provider_name}
              </IonCardTitle>

              <IonCardSubtitle>
                {item.acf?.provider_state}
              </IonCardSubtitle>
            </IonCardHeader>

            <IonCardContent>
              <strong>Specialty:</strong>{' '}
              {item.acf?.provider_specialty}
            </IonCardContent>
          </IonCard>
        ))}
      </IonContent>
    </IonPage>
  );
};

export default Tab3;
